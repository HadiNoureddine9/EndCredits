import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Share, StyleSheet, View } from 'react-native';

import { BackLink } from '@/components/back-link';
import { Button } from '@/components/button';
import { CategoriesSheet } from '@/components/categories-sheet';
import { Field } from '@/components/field';
import { RecurringSheet } from '@/components/recurring-sheet';
import { Row } from '@/components/row';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { Sheet } from '@/components/sheet';
import { DefaultTargetSheet } from '@/components/target-sheet';
import { ThemedText } from '@/components/themed-text';
import { Fit, Motion, Space } from '@/constants/theme';
import { todayKey } from '@/domain/dates';
import { isCurrencyCode } from '@/domain/money';
import { useFormatMoney } from '@/hooks/use-format-money';
import { wholeUnits } from '@/components/money-text';
import { isAppData } from '@/domain/seed';
import type { Settings } from '@/domain/types';
import { useStore } from '@/store/use-store';

/** A plain page behind the gear: Every month, Categories, Currency, Your data. */
export default function SettingsScreen() {
  const router = useRouter();
  const data = useStore((s) => s.data);
  const updateSettings = useStore((s) => s.updateSettings);
  const replaceAll = useStore((s) => s.replaceAll);
  const reset = useStore((s) => s.reset);
  const { settings } = data;

  const format = useFormatMoney();
  const [recurring, setRecurring] = useState(false);
  const [keepAside, setKeepAside] = useState(false);
  const [categories, setCategories] = useState(false);
  const [home, setHome] = useState(settings.homeCurrency);
  const [local, setLocal] = useState(settings.localCurrency ?? '');
  const [rate, setRate] = useState(settings.localRate ? String(settings.localRate) : '');
  const [exporting, setExporting] = useState(false);
  /** One line under the Export row, e.g. "Saved budget-2026-11-13.json" or "Shared", for a few seconds. */
  const [exported, setExported] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  // The three currency fields are typed text. When the stored values change from outside this screen (an Import, a
  // sync from another tab) they are re-seeded; a half-typed code the store holds as `null` is left alone.
  const stored = currencyKey(settings);
  const [written, setWritten] = useState(stored);
  const [synced, setSynced] = useState(stored);
  if (synced !== stored) {
    setSynced(stored);
    if (written !== stored) {
      setHome(settings.homeCurrency);
      setLocal(settings.localCurrency ?? '');
      setRate(settings.localRate ? String(settings.localRate) : '');
    }
  }

  useEffect(() => {
    if (!exported) return;
    const timer = setTimeout(() => setExported(null), Motion.notice);
    return () => clearTimeout(timer);
  }, [exported]);

  const json = JSON.stringify(data, null, 2);
  const canToggle = isCurrencyCode(settings.localCurrency ?? '') && !!settings.localRate;

  function write(patch: Partial<Settings>) {
    setWritten(currencyKey({ ...settings, ...patch }));
    updateSettings(patch);
  }
  function onHome(code: string) {
    const up = code.toUpperCase();
    setHome(up);
    if (isCurrencyCode(up)) write({ homeCurrency: up });
  }
  function onLocal(code: string) {
    const up = code.toUpperCase();
    setLocal(up);
    write({ localCurrency: isCurrencyCode(up) ? up : null, display: isCurrencyCode(up) ? settings.display : 'home' });
  }
  function onRate(text: string) {
    setRate(text);
    const n = Number(text.replace(/,/g, ''));
    write({ localRate: Number.isFinite(n) && n > 0 ? n : null });
  }

  async function exportData() {
    if (Platform.OS === 'web') {
      const name = `budget-${todayKey()}.json`;
      const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
      URL.revokeObjectURL(url);
      setExported(`Saved ${name}`);
    } else {
      const result = await Share.share({ message: json, title: 'Budget backup' });
      if (result.action === Share.sharedAction) setExported('Shared');
    }
  }

  /** Parses the paste. The destructive button only arms when this passes, so nobody confirms a wipe for garbage. */
  function parseImport(): ReturnType<typeof JSON.parse> | null {
    try {
      const parsed: unknown = JSON.parse(importText);
      if (!isAppData(parsed)) throw new Error('shape');
      setImportError(null);
      return parsed;
    } catch {
      setImportError('That does not look like a backup from this app.');
      return null;
    }
  }

  function doImport() {
    const parsed = parseImport();
    if (!parsed) return;
    replaceAll(parsed);
    setImporting(false);
    setImportText('');
    setImportError(null);
  }

  const recurringCount = data.recurring.length;
  const defaultTarget = settings.savingsTargetMinor ?? 0;
  const targetText = wholeUnits(format(defaultTarget, { compact: format(defaultTarget).length > Fit.meta }));
  const monthCount = Object.keys(data.months).length;
  const showingLocal = settings.display === 'local' && !!settings.localCurrency;
  const shown = showingLocal ? settings.localCurrency : settings.homeCurrency;
  const other = showingLocal ? settings.homeCurrency : settings.localCurrency;
  const edit = (
    <ThemedText type="backCaps" color="fg2">
      Edit
    </ThemedText>
  );

  return (
    <Screen>
      <View style={styles.page}>
        <BackLink label="Home" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
        <ThemedText type="displayHero" style={styles.title}>
          Settings
        </ThemedText>

        <Section label="Every month">
          <Row title="Recurring Income and Expenses" subtitle={recurringCount === 0 ? 'None set yet' : `${recurringCount} Recurring`} right={edit} onPress={() => setRecurring(true)} />
          <Row
            title="Keep aside every month"
            subtitle={defaultTarget > 0 ? `${targetText} · every new Month starts with it` : 'Nothing kept aside yet'}
            right={edit}
            onPress={() => setKeepAside(true)}
          />
        </Section>

        <Section label="Categories">
          <Row
            title="Expense and Income categories"
            subtitle={`${data.categories.length} ${data.categories.length === 1 ? 'category' : 'categories'}`}
            right={edit}
            onPress={() => setCategories(true)}
          />
        </Section>

        <Section label="Currency" kind="stack">
          <Field label="Home" value={home} onChangeText={onHome} autoCapitalize="characters" maxLength={3} error={isCurrencyCode(home) ? undefined : 'Three-letter code like USD or EUR'} />
          <Field label="Local (optional)" value={local} onChangeText={onLocal} placeholder="LBP" autoCapitalize="characters" maxLength={3} error={local && !isCurrencyCode(local) ? 'Three-letter code' : undefined} />
          {isCurrencyCode(local) && (
            <Field label={`1 ${home} = ? ${local}`} value={rate} onChangeText={onRate} placeholder="Rate" keyboardType="decimal-pad" inputMode="decimal" />
          )}
          {canToggle && (
            <Row
              title={`Show amounts in ${other}`}
              subtitle={`Showing ${shown} · stored in ${settings.homeCurrency}`}
              right={
                <ThemedText type="backCaps" color="fg2">
                  Switch
                </ThemedText>
              }
              onPress={() => updateSettings({ display: showingLocal ? 'home' : 'local' })}
            />
          )}
        </Section>

        <Section label="Your data">
          <Row
            title="Export backup"
            subtitle={exported ?? `${monthCount} ${monthCount === 1 ? 'Month' : 'Months'}, kept on this device only`}
            onPress={Platform.OS === 'web' ? exportData : () => setExporting(true)}
          />
          <Row title="Import backup" subtitle="Replaces everything in the app" onPress={() => setImporting(true)} />
        </Section>

        <Button variant="destructive" title="Erase all data" confirmTitle="Tap again to erase everything" onPress={reset} />

        <ThemedText type="small" color="fg3" style={styles.footer}>
          Budget Tracker · kept on this device
        </ThemedText>
      </View>

      {recurring && <RecurringSheet onClose={() => setRecurring(false)} />}
      {keepAside && <DefaultTargetSheet onClose={() => setKeepAside(false)} />}
      {categories && <CategoriesSheet onClose={() => setCategories(false)} />}

      <Sheet visible={exporting} onClose={() => setExporting(false)} title="Export backup">
        <Button title="Share as text" onPress={exportData} />
        {exported && (
          <ThemedText type="small" color="fg">
            {exported}
          </ThemedText>
        )}
        <Field value={json} multiline editable={false} />
      </Sheet>

      <Sheet visible={importing} dirty={importText.trim().length > 0} onClose={() => setImporting(false)} title="Import backup">
        <ThemedText type="small" color="fg2">
          Paste the contents of a backup file. This replaces everything currently in the app.
        </ThemedText>
        <Field
          value={importText}
          onChangeText={(t) => {
            setImportText(t);
            if (importError) setImportError(null);
          }}
          multiline
          autoFocus={importing}
          placeholder="{ ... }"
          error={importError}
        />
        <Button
          variant="destructive"
          title="Replace my data"
          confirmTitle="Tap again to replace everything"
          beforeArm={() => parseImport() !== null}
          onPress={doImport}
          disabled={!importText.trim()}
        />
      </Sheet>
    </Screen>
  );
}

/** The stored currency settings as one comparable string. */
function currencyKey(s: Settings): string {
  return `${s.homeCurrency}|${s.localCurrency ?? ''}|${s.localRate ?? ''}`;
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: Space.gutter, paddingTop: Space.poster, gap: Space.section },
  title: { marginTop: Space.unit },
  footer: { textAlign: 'center' },
});
