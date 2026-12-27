// Fake actions for the prototype. Real services replace these later; the UI only imports from this folder.
import { toast } from "@/components/wasl/Toast";

/** Shows the short "Demo only" message for a control that has no real effect yet. */
export function demoOnly(message: string) {
  toast.show({ message, kind: "info" });
}

/** Stands in for a network request. */
export function fakeRequest(ms = 1200, fail = false): Promise<void> {
  return new Promise((resolve, reject) => {
    setTimeout(() => (fail ? reject(new Error("demo")) : resolve()), ms);
  });
}
