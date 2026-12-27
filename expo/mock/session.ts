// The pretend signed-in person. A real account service replaces this file later; screens only read and call it.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

export type AuthProvider = "email" | "google" | "facebook" | "apple";

export type Session = {
  /** False until the saved state has been read. */
  ready: boolean;
  signedIn: boolean;
  provider: AuthProvider | null;
  email: string;
  username: string;
  displayName: string;
  bio: string;
  notifications: "unknown" | "allowed" | "later";
};

const KEY = "wasl.mock.signedIn";
const blank: Omit<Session, "ready" | "signedIn"> = {
  provider: null,
  email: "",
  username: "",
  displayName: "",
  bio: "",
  notifications: "unknown",
};

let state: Session = { ready: false, signedIn: false, ...blank };
const listeners = new Set<() => void>();

function publish(patch: Partial<Session>) {
  state = { ...state, ...patch };
  for (const notify of listeners) notify();
}
function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}
const read = () => state;

export const session = {
  /** Reads whether someone was signed in last time. Call once when the app starts. */
  hydrate() {
    if (state.ready) return;
    AsyncStorage.getItem(KEY)
      .then((saved) => publish({ ready: true, signedIn: saved === "1" }))
      .catch(() => publish({ ready: true }));
  },
  /** What has been entered so far on the way in. */
  update(patch: Partial<Omit<Session, "ready" | "signedIn">>) {
    publish(patch);
  },
  signIn() {
    publish({ signedIn: true });
    AsyncStorage.setItem(KEY, "1").catch(() => {});
  },
  signOut() {
    publish({ signedIn: false, ...blank });
    AsyncStorage.removeItem(KEY).catch(() => {});
  },
};

export function useSession(): Session {
  return useSyncExternalStore(subscribe, read, read);
}
