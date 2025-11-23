import { createWithEqualityFn } from "zustand/traditional";
import { persist } from "zustand/middleware";
import type { ThemePreference } from "@/types";
import { createPersistStorage } from "@/lib/storage";

type SettingsStore = {
  theme: ThemePreference;
  aiAssistantEnabled: boolean;
  toggleTheme: () => void;
  setTheme: (theme: ThemePreference) => void;
  toggleAiAssistant: () => void;
};

export const useSettingsStore = createWithEqualityFn<SettingsStore>()(
  persist(
    (set, get) => ({
      theme: "light",
      aiAssistantEnabled: false,
      toggleTheme: () =>
        set({
          theme: get().theme === "light" ? "dark" : "light"
        }),
      setTheme: (theme) => set({ theme }),
      toggleAiAssistant: () =>
        set((state) => ({
          aiAssistantEnabled: !state.aiAssistantEnabled
        }))
    }),
    {
      name: "second-brain-settings",
      storage: createPersistStorage()
    }
  )
);
