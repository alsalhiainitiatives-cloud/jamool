"use client";

import { useSyncExternalStore } from "react";

const key = "jamool.interface-sound";
export const interfaceSoundEvent = "jamool:interface-sound";
let temporary: boolean | undefined;

export function interfaceSoundEnabled() {
  if (typeof window === "undefined") return true;
  try { return temporary ?? localStorage.getItem(key) !== "off"; }
  catch { return temporary ?? true; }
}

export function setInterfaceSound(enabled: boolean) {
  try { localStorage.setItem(key, enabled ? "on" : "off"); temporary = undefined; }
  catch { temporary = enabled; }
  window.dispatchEvent(new Event(interfaceSoundEvent));
}

function subscribe(listener: () => void) {
  window.addEventListener(interfaceSoundEvent, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(interfaceSoundEvent, listener);
    window.removeEventListener("storage", listener);
  };
}

export function useInterfaceSound() {
  return useSyncExternalStore(subscribe, interfaceSoundEnabled, () => true);
}
