"use client";

import { useSyncExternalStore } from "react";
import { PRELOADER_KEY } from "./config";

/**
 * Preloader lifecycle, stored on <html data-preloader>:
 *
 *   show     overlay visible, hero entrances paused, scrolling locked
 *   leaving  overlay dissolving; hero entrances run underneath it
 *   seen     overlay gone for the rest of this tab session
 *
 * The initial value is written by an inline <head> script before first paint
 * (see config.ts), so returning visits never flash the overlay and
 * the server markup stays identical for every visitor.
 */
export type PreloaderState = "show" | "leaving" | "seen";

const EVENT = "rf:preloader";

export function readPreloaderState(): PreloaderState {
  const v = document.documentElement.dataset.preloader;
  return v === "show" || v === "leaving" ? v : "seen";
}

export function setPreloaderState(state: PreloaderState) {
  document.documentElement.dataset.preloader = state;
  if (state === "seen") {
    try {
      window.sessionStorage.setItem(PRELOADER_KEY, "1");
    } catch {
      /* storage blocked: the overlay simply shows again next load */
    }
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: state }));
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  // The head-script failsafe changes the attribute without dispatching.
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-preloader"] });
  return () => {
    window.removeEventListener(EVENT, onChange);
    observer.disconnect();
  };
}

/** Server and hydration render "show" (markup is hidden by CSS unless active). */
export function usePreloaderState(): PreloaderState {
  return useSyncExternalStore(subscribe, readPreloaderState, () => "show");
}

/**
 * Runs `cb` once the overlay starts leaving (immediately if it isn't showing).
 * Returns a cleanup function.
 */
export function onPreloaderClear(cb: () => void): () => void {
  if (readPreloaderState() !== "show") {
    cb();
    return () => {};
  }
  let unsubscribe = () => {};
  unsubscribe = subscribe(() => {
    if (readPreloaderState() === "show") return;
    unsubscribe();
    cb();
  });
  return () => unsubscribe();
}
