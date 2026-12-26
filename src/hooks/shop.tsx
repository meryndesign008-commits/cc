import React, { createContext, useContext, useState } from "react";
import { useColorScheme, useWindowDimensions } from "react-native";
import { router } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../services/api";
import { Command, Line, Sheet, Snapshot, Product } from "../types";
import { usePreferences } from "../store/preferences";
import { light, dark } from "../theme";
export function useController() {
  const client = useQueryClient(),
    prefs = usePreferences(),
    system = useColorScheme(),
    { width } = useWindowDimensions();
  const C =
    prefs.theme === "Dark" || (prefs.theme === "System" && system === "dark")
      ? dark
      : light;
  const q = useQuery({
    queryKey: ["snapshot"],
    queryFn: api.snapshot,
    staleTime: 30000,
    refetchInterval: 60000,
    retry: 0,
  });
  const [sheet, setSheet] = useState<Sheet | null>(null),
    [toast, setToast] = useState<{
      text: string;
      action?: () => void;
      label?: string;
      id: number;
    } | null>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const notify = (text: string, action?: () => void, label?: string) => {
    clearTimeout(timer.current);
    setToast({ text, action, label, id: Date.now() });
    timer.current = setTimeout(() => setToast(null), 4500);
  };
  const go = (page: string, params: Record<string, string> = {}) => {
    setSheet(null);
    if (page === "home") router.navigate("/");
    else router.push({ pathname: "/[page]", params: { ...params, page } });
  };
  const open = (kind: string, value?: string) => setSheet({ kind, value });
  const refresh = async () => {
    await client.invalidateQueries({ queryKey: ["snapshot"] });
    await client.invalidateQueries({ queryKey: ["catalog"] });
  };
  const act = async (c: Command) => {
    const before = client.getQueryData<Snapshot>(["snapshot"]);
    if (before && (c.type === "cart" || c.type === "wish"))
      client.setQueryData(["snapshot"], {
        ...before,
        account: {
          ...before.account,
          ...(c.type === "cart"
            ? { cart: c.lines }
            : {
                wishes: before.account.wishes.includes(c.id)
                  ? before.account.wishes.filter((i) => i !== c.id)
                  : [...before.account.wishes, c.id],
              }),
        },
      });
    try {
      const n = await api.command(c);
      client.setQueryData(["snapshot"], n);
      return true;
    } catch (e) {
      if (before) client.setQueryData(["snapshot"], before);
      notify(e instanceof Error ? e.message : "Please try again.");
      return false;
    }
  };
  const add = async (p: Product, qty = 1, variant = 0, silent = false) => {
    const a = client.getQueryData<Snapshot>(["snapshot"])?.account;
    if (!a) return false;
    const lines: Line[] = a.cart.map((l) => ({ ...l })),
      l = lines.find((l) => l.id === p.id && l.variant === variant);
    if ((l?.qty || 0) + qty > p.stock) {
      notify("The requested quantity is not in stock.");
      return false;
    }
    if (l) l.qty += qty;
    else lines.push({ id: p.id, qty, variant, selected: true });
    const ok = await act({ type: "cart", lines });
    if (ok && !silent)
      notify("Added to your cart", () => go("cart"), "View cart");
    return ok;
  };
  return {
    C,
    prefs,
    width,
    desktop: width >= 900,
    wide: width >= 1180,
    q,
    data: q.data,
    go,
    open,
    sheet,
    setSheet,
    toast,
    setToast,
    notify,
    refresh,
    act,
    add,
  };
}
const ShopContext = createContext<ReturnType<typeof useController> | null>(
  null,
);
export const ShopProvider = ShopContext.Provider;
export const useShop = () => {
  const x = useContext(ShopContext);
  if (!x) throw Error("Shop provider unavailable");
  return x;
};
