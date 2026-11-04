// #genai: Zustand store for client-only UI state.
// Server state belongs in React Query, not here.
import { create } from 'zustand';

import { StorageKeys } from '@/constants/storageKeys';
import { DEFAULT_GRADIENT, DEFAULT_LOOK, gradientById, isLook } from '@/components/brand/gradients';
import { storage } from '@/lib/storage';

const VALID_PREFERENCES = ['system', 'light', 'dark'];

export const useSettingsStore = create((set) => ({
  // 'system' follows the OS appearance; 'light'/'dark' pin it.
  themePreference: 'system',
  // How the account card is dressed: which fluid gradient, and whether it is a banner or the whole card.
  profileGradient: DEFAULT_GRADIENT,
  profileLook: DEFAULT_LOOK,
  hydrated: false,

  setThemePreference: (preference) => {
    if (!VALID_PREFERENCES.includes(preference)) return;
    set({ themePreference: preference });
    storage.set(StorageKeys.themePreference, preference);
  },

  setProfileGradient: (id) => {
    if (!gradientById(id)) return;
    set({ profileGradient: id });
    storage.set(StorageKeys.profileGradient, id);
  },

  setProfileLook: (id) => {
    if (!isLook(id)) return;
    set({ profileLook: id });
    storage.set(StorageKeys.profileLook, id);
  },

  hydrate: async () => {
    const stored = await storage.get(StorageKeys.themePreference);
    const gradient = await storage.get(StorageKeys.profileGradient);
    const look = await storage.get(StorageKeys.profileLook);
    set({
      themePreference: VALID_PREFERENCES.includes(stored) ? stored : 'system',
      profileGradient: gradientById(gradient) ? gradient : DEFAULT_GRADIENT,
      profileLook: isLook(look) ? look : DEFAULT_LOOK,
      hydrated: true,
    });
  },
}));
