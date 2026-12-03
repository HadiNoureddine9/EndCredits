/**
 * Single app store. Holds the whole AppData document and persists it as one JSON blob.
 * Actions are thin: they delegate the rules to the domain layer.
 */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { currentMonth } from '@/domain/dates';
import { newId } from '@/domain/ids';
import { rescaleAmounts } from '@/domain/money';
import { freezeTargets, missingMonthKeys, openMonth, reconcileRecurring, removeEntry } from '@/domain/month';
import { nextColor, nextSortOrder } from '@/domain/categories';
import { emptyData, isAppData, migrate } from '@/domain/seed';
import {
  SCHEMA_VERSION,
  type AppData,
  type Category,
  type CategoryId,
  type Entry,
  type EntryKind,
  type Id,
  type MonthKey,
  type Recurring,
  type Settings,
} from '@/domain/types';

import { asyncStorageAdapter } from './storage';

export const STORAGE_KEY = 'budget-tracker:data';

export type EntryInput = Pick<Entry, 'kind' | 'label' | 'amountMinor' | 'categoryId' | 'date'>;
export type RecurringInput = Pick<Recurring, 'kind' | 'label' | 'amountMinor' | 'categoryId'>;
export type CategoryInput = Pick<Category, 'kind' | 'name' | 'icon'>;

interface Actions {
  hydrated: boolean;
  setHydrated: () => void;

  /** Make sure the Month exists and, if it is the current one, matches the Recurring list. */
  ensureMonth: (key: MonthKey) => void;
  /** Open a Finished Month the user wants to fill in after the fact, with the Recurrings already in it. No-op if it exists or is in the future. */
  addPastMonth: (key: MonthKey) => void;

  /** Remove a Finished Month and everything in it. The Live Month cannot be deleted. */
  deleteMonth: (key: MonthKey) => void;

  addEntry: (month: MonthKey, input: EntryInput) => Id;
  updateEntry: (month: MonthKey, id: Id, patch: Partial<EntryInput>) => void;
  deleteEntry: (month: MonthKey, id: Id) => void;

  addRecurring: (input: RecurringInput) => Id;
  updateRecurring: (id: Id, patch: Partial<RecurringInput>) => void;
  deleteRecurring: (id: Id) => void;

  addCategory: (input: CategoryInput) => Id;
  updateCategory: (id: Id, patch: Partial<CategoryInput>) => void;
  /** Entries and Recurrings in that category become free (uncategorized). */
  deleteCategory: (id: Id) => void;

  /** Override this Month's savings target; `null` returns it to the default. */
  setMonthTarget: (month: MonthKey, amountMinor: number | null) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  rememberCategory: (kind: EntryKind, id: CategoryId | null) => void;
  replaceAll: (data: AppData) => void;
  reset: () => void;
}

export type Store = { data: AppData } & Actions;

export const useStore = create<Store>()(
  persist(
    (set, get) => {
      const mutate = (fn: (d: AppData) => AppData) => set({ data: fn(get().data) });

      const withMonth = (d: AppData, key: MonthKey, fn: (m: AppData['months'][string]) => AppData['months'][string]): AppData => {
        const existing = d.months[key] ?? openMonth(key, key === currentMonth() ? d.recurring : []);
        return { ...d, months: { ...d.months, [key]: fn(existing) } };
      };

      const syncCurrentMonth = (d: AppData): AppData => {
        const key = currentMonth();
        const month = d.months[key];
        if (!month) return d;
        const next = reconcileRecurring(month, d.recurring);
        return next === month ? d : { ...d, months: { ...d.months, [key]: next } };
      };

      return {
        data: emptyData(),
        hydrated: false,
        setHydrated: () => set({ hydrated: true }),

        ensureMonth: (key) =>
          mutate((d) => {
            const now = currentMonth();
            if (key > now) return d;
            let next = d;
            if (!next.settings.firstMonth) next = { ...next, settings: { ...next.settings, firstMonth: now } };
            // Months the app was never opened in still happened: open them with their Recurrings so Saved stays honest.
            // `missingMonthKeys` never returns an existing key, so nothing already recorded is touched.
            for (const gap of missingMonthKeys(Object.keys(d.months), now, next.settings.firstMonth)) {
              next = { ...next, months: { ...next.months, [gap]: openMonth(gap, next.recurring) } };
            }
            if (!next.months[key]) next = withMonth(next, key, (m) => m);
            const frozen = freezeTargets(next.months, now, next.settings.savingsTargetMinor ?? 0);
            if (frozen !== next.months) next = { ...next, months: frozen };
            return key === now ? syncCurrentMonth(next) : next;
          }),

        addPastMonth: (key) =>
          mutate((d) => {
            const now = currentMonth();
            if (key >= now || d.months[key]) return d;
            const month = { ...openMonth(key, d.recurring), savingsTargetMinor: d.settings.savingsTargetMinor ?? 0 };
            return { ...d, months: { ...d.months, [key]: month } };
          }),

        deleteMonth: (key) =>
          mutate((d) => {
            if (key >= currentMonth() || !d.months[key]) return d;
            const { [key]: _gone, ...months } = d.months;
            return { ...d, months };
          }),

        addEntry: (month, input) => {
          const id = newId();
          mutate((d) =>
            withMonth(d, month, (m) => ({
              ...m,
              entries: [...m.entries, { ...input, id, source: 'manual', createdAt: Date.now() }],
            })),
          );
          return id;
        },
        updateEntry: (month, id, patch) =>
          mutate((d) =>
            withMonth(d, month, (m) => ({
              ...m,
              entries: m.entries.map((e) =>
                e.id === id ? { ...e, ...patch, ...(e.source === 'recurring' ? { overridden: true } : {}) } : e,
              ),
            })),
          ),
        deleteEntry: (month, id) => mutate((d) => withMonth(d, month, (m) => removeEntry(m, id))),

        addRecurring: (input) => {
          const id = newId();
          mutate((d) => syncCurrentMonth({ ...d, recurring: [...d.recurring, { ...input, id, createdAt: Date.now() }] }));
          return id;
        },
        updateRecurring: (id, patch) =>
          mutate((d) => syncCurrentMonth({ ...d, recurring: d.recurring.map((r) => (r.id === id ? { ...r, ...patch } : r)) })),
        deleteRecurring: (id) =>
          mutate((d) => syncCurrentMonth({ ...d, recurring: d.recurring.filter((r) => r.id !== id) })),

        addCategory: (input) => {
          const id = newId();
          mutate((d) => ({
            ...d,
            categories: [...d.categories, { ...input, id, color: nextColor(d.categories), sortOrder: nextSortOrder(d.categories) }],
          }));
          return id;
        },
        updateCategory: (id, patch) =>
          mutate((d) => ({ ...d, categories: d.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),
        deleteCategory: (id) =>
          mutate((d) => {
            const clear = <T extends { categoryId: Id | null }>(x: T): T => (x.categoryId === id ? { ...x, categoryId: null } : x);
            const months = Object.fromEntries(
              Object.entries(d.months).map(([k, m]) => [k, { ...m, entries: m.entries.map(clear) }]),
            );
            return { ...d, categories: d.categories.filter((c) => c.id !== id), recurring: d.recurring.map(clear), months };
          }),

        setMonthTarget: (month, amountMinor) =>
          mutate((d) =>
            withMonth(d, month, (m) => {
              const { savingsTargetMinor: _drop, ...rest } = m;
              return amountMinor === null ? rest : { ...rest, savingsTargetMinor: amountMinor };
            }),
          ),

        updateSettings: (patch) =>
          mutate((d) => {
            const next = { ...d, settings: { ...d.settings, ...patch } };
            // A Home Currency with a different minor-unit count changes what every stored integer means.
            return patch.homeCurrency && patch.homeCurrency !== d.settings.homeCurrency
              ? rescaleAmounts(next, d.settings.homeCurrency, patch.homeCurrency)
              : next;
          }),
        rememberCategory: (kind, id) =>
          mutate((d) => ({ ...d, settings: { ...d.settings, lastCategory: { ...d.settings.lastCategory, [kind]: id } } })),
        replaceAll: (data) => set({ data: migrate(data) }),
        reset: () => set({ data: emptyData() }),
      };
    },
    {
      name: STORAGE_KEY,
      version: SCHEMA_VERSION,
      storage: createJSONStorage(() => asyncStorageAdapter),
      partialize: (s) => ({ data: s.data }),
      migrate: (persisted, version) => {
        // Schema 1 was a different model (envelope budgeting). Start clean rather than guess.
        if (version < 2) return { data: emptyData() };
        return persisted as { data: AppData };
      },
      // Runs on every load, not only on a version bump: a document can carry the current version
      // number but miss newer fields if it was written mid-upgrade. `migrate` is idempotent.
      merge: (persisted, current) => {
        const stored = (persisted as { data?: unknown } | undefined)?.data;
        // A document that fails validation is not loaded: the app starts empty rather than crashing on every launch.
        return { ...current, data: isAppData(stored) ? migrate(stored) : current.data };
      },
      onRehydrateStorage: () => (state, error) => {
        if (!error && state) {
          state.setHydrated();
          return;
        }
        // Storage unreadable (or no storage at all during static rendering). On a device, start empty rather than hang;
        // on the server there is nothing to persist to, so leave the state alone.
        if (typeof window !== 'undefined') useStore.setState({ hydrated: true });
      },
    },
  ),
);

// Web: another tab of the app wrote the document. Re-read it instead of overwriting it with ours.
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) void useStore.persist.rehydrate();
  });
}

export const useSettings = () => useStore((s) => s.data.settings);
