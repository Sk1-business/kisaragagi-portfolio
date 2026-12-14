import { useCallback, useSyncExternalStore } from "react";
import type { AppState } from "./types";
import { loadState, saveState } from "./store";

let snapshot = loadState();
const subs = new Set<() => void>();

function emit() {
  subs.forEach((fn) => fn());
}

export function useAppState() {
  const state = useSyncExternalStore(
    (onStore) => {
      subs.add(onStore);
      return () => subs.delete(onStore);
    },
    () => snapshot,
    () => snapshot
  );

  const setState = useCallback((next: AppState | ((prev: AppState) => AppState)) => {
    snapshot = typeof next === "function" ? next(snapshot) : next;
    saveState(snapshot);
    emit();
  }, []);

  return [state, setState] as const;
}