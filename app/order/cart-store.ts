"use client";

import { useMemo, useSyncExternalStore } from "react";
import { getDish, lineKey, MAX_CART_LINES, MAX_QUANTITY, parseCart, validChoices, type CartLine } from "./order-model";

const STORAGE_KEY = "empolezno.dietoff.cart.v1";
const EVENT = "empolezno-cart-change";
let fallback = "[]";
let storageFailed = false;

function getSnapshot() {
  try {
    if (!storageFailed) return window.localStorage.getItem(STORAGE_KEY) || "[]";
  } catch {
    storageFailed = true;
  }
  return fallback;
}

function serverSnapshot() { return "[]"; }

function subscribe(callback: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === STORAGE_KEY || event.key === null) callback();
  }
  window.addEventListener("storage", onStorage);
  window.addEventListener(EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(EVENT, callback);
  };
}

function write(lines: CartLine[]) {
  const value = JSON.stringify(lines);
  fallback = value;
  try {
    if (!storageFailed) window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    storageFailed = true;
  }
  window.dispatchEvent(new Event(EVENT));
}

export function addToCart(dishId: string, choices: string[]) {
  const dish = getDish(dishId);
  if (!dish || !validChoices(dish, choices)) return false;
  const lines = parseCart(getSnapshot());
  const key = lineKey({ dishId, choices });
  const previous = lines.find(line => lineKey(line) === key);
  if (previous) {
    if (previous.quantity >= MAX_QUANTITY) return false;
    previous.quantity += 1;
  } else {
    if (lines.length >= MAX_CART_LINES) return false;
    lines.push({ dishId, choices: [...choices], quantity: 1 });
  }
  write(lines);
  return true;
}

export function changeQuantity(key: string, delta: number) {
  if (delta !== 1 && delta !== -1) return;
  const lines = parseCart(getSnapshot()).map(line =>
    lineKey(line) === key ? { ...line, quantity: Math.min(MAX_QUANTITY, line.quantity + delta) } : line
  ).filter(line => line.quantity > 0);
  write(lines);
}

export function removeLine(key: string) {
  write(parseCart(getSnapshot()).filter(line => lineKey(line) !== key));
}

export function clearCart() {
  write([]);
}

export function useCart() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, serverSnapshot);
  return useMemo(() => parseCart(snapshot), [snapshot]);
}
