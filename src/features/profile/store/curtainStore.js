// #genai: Whether the account curtain is down. The navigation bar reads it so it steps away while the
// curtain covers the screen. Client-only UI state.
import { create } from 'zustand';

export const useCurtainStore = create((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));
