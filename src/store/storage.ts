/**
 * Persistence port. The store only knows this interface; swapping to file sync or a server
 * later means adding another adapter here, not touching the store or the domain.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { StateStorage } from 'zustand/middleware';

export type DocumentStorage = StateStorage;

export const CORRUPT_SUFFIX = ':corrupt';

export const asyncStorageAdapter: DocumentStorage = {
  getItem: async (name) => {
    const raw = await AsyncStorage.getItem(name);
    if (raw === null) return null;
    try {
      JSON.parse(raw);
      return raw;
    } catch {
      // Keep the bytes for manual recovery, but never let them block the app from starting.
      await AsyncStorage.setItem(name + CORRUPT_SUFFIX, raw);
      await AsyncStorage.removeItem(name);
      return null;
    }
  },
  setItem: (name, value) => AsyncStorage.setItem(name, value),
  removeItem: (name) => AsyncStorage.removeItem(name),
};
