import { useSyncExternalStore } from "react";

// Whether the launch screen has stepped aside, so the first screen can start its own entrance once it is in view.
let launched = false;
const listeners = new Set<() => void>();

export function markLaunched() {
  if (launched) return;
  launched = true;
  for (const notify of listeners) notify();
}

export function useLaunched(): boolean {
  return useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => {
        listeners.delete(notify);
      };
    },
    () => launched,
    () => launched,
  );
}
