// Pretend account actions. Each one waits like a network request and answers by simple rules, so every state of the
// sign-in screens can be reached. A real service replaces this file later.
import { fakeRequest } from "./actions";
import type { AuthProvider } from "./session";
import { isUsernameTaken } from "./usernames";

/** The one password that logs in. Anything else is "wrong". */
export const DEMO_PASSWORD = "wasl1234";
/** An address that already has an account, to show the registration error. */
export const TAKEN_EMAIL = "taken@wasl.app";

export const providerName: Record<Exclude<AuthProvider, "email">, string> = {
  google: "Google",
  facebook: "Facebook",
  apple: "Apple",
};

export async function registerWithEmail(email: string): Promise<"ok" | "emailTaken"> {
  await fakeRequest(1200);
  return email.trim().toLowerCase() === TAKEN_EMAIL ? "emailTaken" : "ok";
}

export async function logIn(_email: string, password: string): Promise<"ok" | "wrongCredentials"> {
  await fakeRequest(1000);
  return password === DEMO_PASSWORD ? "ok" : "wrongCredentials";
}

export async function sendPasswordReset(_email: string): Promise<void> {
  await fakeRequest(1000);
}

export async function resendVerification(): Promise<void> {
  await fakeRequest(700);
}

/** What the provider's own window can send back. The prototype lets the person pick. */
export type SocialOutcome = "newUser" | "existingUser" | "cancelled" | "error";

export async function finishSocialSignIn(outcome: SocialOutcome): Promise<SocialOutcome> {
  await fakeRequest(outcome === "cancelled" ? 300 : 1200);
  return outcome;
}

export async function checkUsername(username: string): Promise<"available" | "taken"> {
  await fakeRequest(600);
  return isUsernameTaken(username) ? "taken" : "available";
}

export async function saveProfile(): Promise<void> {
  await fakeRequest(700);
}
