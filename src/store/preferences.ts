import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Country, Currency } from "../types";
import { currencies } from "../config/commerce";
type Preferences = {
  country: Country;
  currency: Currency;
  manual: boolean;
  theme: "Light" | "Dark" | "System";
  promos: boolean;
  alerts: boolean;
  countryTo: (c: Country) => void;
  currencyTo: (c: Currency | "Automatic") => void;
  setTheme: (t: Preferences["theme"]) => void;
  toggle: (k: "promos" | "alerts") => void;
};
export const usePreferences = create<Preferences>()(
  persist(
    (set, get) => ({
      country: "GH",
      currency: "GHS",
      manual: false,
      theme: "Light",
      promos: true,
      alerts: true,
      countryTo: (c) =>
        set({
          country: c,
          currency: get().manual ? get().currency : currencies[c],
        }),
      currencyTo: (c) =>
        set({
          manual: c !== "Automatic",
          currency: c === "Automatic" ? currencies[get().country] : c,
        }),
      setTheme: (theme) => set({ theme }),
      toggle: (k) => set({ [k]: !get()[k] }),
    }),
    {
      name: "sankobridge.preferences",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
