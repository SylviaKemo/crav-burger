"use client";

import { useSyncExternalStore } from "react";
import { CATALOGUE, type MenuItem } from "@/data/content";

/**
 * The shopping cart: a tiny store shared by the burger cards, the floating
 * cart button and the checkout drawer. Lines are kept in localStorage so the
 * bag survives a reload. Read it with `useCart()`.
 */

type Line = { name: string; qty: number };
type State = { lines: Line[]; open: boolean };

const KEY = "crav-cart";
const MAX_QTY = 20;
const EMPTY: State = { lines: [], open: false };

let state: State = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]") as Line[];
    const known = new Set(CATALOGUE.items.map((i) => i.name));
    state = { ...state, lines: saved.filter((l) => known.has(l.name) && l.qty > 0) };
  } catch {
    // Unreadable storage: start with an empty bag.
  }
}

function set(next: Partial<State>) {
  state = { ...state, ...next };
  if (next.lines) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state.lines));
    } catch {
      // Private mode / storage full: the cart still works for this visit.
    }
  }
  listeners.forEach((l) => l());
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const getSnapshot = () => {
  load();
  return state;
};
const getServerSnapshot = () => EMPTY;

const setQty = (name: string, qty: number) => {
  const q = Math.max(0, Math.min(MAX_QTY, Math.round(qty)));
  const rest = state.lines.filter((l) => l.name !== name);
  if (q === 0) return set({ lines: rest });
  const i = state.lines.findIndex((l) => l.name === name);
  const lines = [...state.lines];
  if (i === -1) lines.push({ name, qty: q });
  else lines[i] = { name, qty: q };
  set({ lines });
};

const actions = {
  add: (name: string) => setQty(name, (state.lines.find((l) => l.name === name)?.qty ?? 0) + 1),
  setQty,
  remove: (name: string) => setQty(name, 0),
  clear: () => set({ lines: [] }),
  openCart: () => set({ open: true }),
  closeCart: () => set({ open: false }),
};

export type CartItem = MenuItem & { qty: number; total: number };

export function useCart() {
  const { lines, open } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const items: CartItem[] = lines.flatMap((l) => {
    const item = CATALOGUE.items.find((i) => i.name === l.name);
    return item ? [{ ...item, qty: l.qty, total: item.price * l.qty }] : [];
  });
  return {
    items,
    open,
    count: items.reduce((n, i) => n + i.qty, 0),
    subtotal: items.reduce((n, i) => n + i.total, 0),
    ...actions,
  };
}

/** "KSh 1,250" */
export const ksh = (amount: number) => `KSh ${amount.toLocaleString("en-KE")}`;
