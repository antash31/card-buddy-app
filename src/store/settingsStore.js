// #genai: Zustand store for client-only UI state.
// Server state belongs in React Query, not here.
import { create } from 'zustand';

import { StorageKeys } from '@/constants/storageKeys';
import { characterById } from '@/components/brand/characters';
import { storage } from '@/lib/storage';

const VALID_PREFERENCES = ['system', 'light', 'dark'];

export const useSettingsStore = create((set) => ({
  // 'system' follows the OS appearance; 'light'/'dark' pin it.
  themePreference: 'system',
  // The character the person chose; null until they do (see `characterFor`).
  characterId: null,
  hydrated: false,

  setThemePreference: (preference) => {
    if (!VALID_PREFERENCES.includes(preference)) return;
    set({ themePreference: preference });
    storage.set(StorageKeys.themePreference, preference);
  },

  setCharacter: (id) => {
    if (!characterById(id)) return;
    set({ characterId: id });
    storage.set(StorageKeys.character, id);
  },

  hydrate: async () => {
    const stored = await storage.get(StorageKeys.themePreference);
    const character = await storage.get(StorageKeys.character);
    set({
      themePreference: VALID_PREFERENCES.includes(stored) ? stored : 'system',
      characterId: characterById(character) ? character : null,
      hydrated: true,
    });
  },
}));
