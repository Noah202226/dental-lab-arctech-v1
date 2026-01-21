import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SettingsState {
  appTitle: string;
  timeFormat: "12h" | "24h";
  showClock: boolean;
  theme: "dark" | "light";
  setAppTitle: (title: string) => void;
  setTimeFormat: (format: "12h" | "24h") => void;
  toggleClock: () => void;
  setTheme: (theme: "dark" | "light") => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      // Default Values
      appTitle: "Precision Records",
      timeFormat: "12h",
      showClock: true,
      theme: "dark",

      // Setters
      setAppTitle: (appTitle) => set({ appTitle }),

      setTimeFormat: (timeFormat) => set({ timeFormat }),

      toggleClock: () => set((state) => ({ showClock: !state.showClock })),

      setTheme: (theme) => {
        set({ theme });

        // Apply or remove the 'dark' class for Tailwind CSS support
        if (typeof window !== "undefined") {
          if (theme === "dark") {
            document.documentElement.classList.add("dark");
          } else {
            document.documentElement.classList.remove("dark");
          }
        }
      },
    }),
    {
      name: "jfm-settings", // Automatically persists to localStorage
    }
  )
);
