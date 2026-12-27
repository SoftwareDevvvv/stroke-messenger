// Rules for what people type on the way in. No React here, so they can be tested on their own.

export const USERNAME_MIN = 3;
export const USERNAME_MAX = 20;
export const PASSWORD_MIN = 8;
export const NAME_MAX = 40;
export const BIO_MAX = 120;

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export type PasswordRules = { length: boolean; letter: boolean; number: boolean };

/** Which password requirements are met so far. Letters count in any script. */
export function passwordRules(password: string): PasswordRules {
  return {
    length: Array.from(password).length >= PASSWORD_MIN,
    letter: /\p{L}/u.test(password),
    number: /\d/.test(password),
  };
}

export function passwordIsStrong(password: string): boolean {
  const rules = passwordRules(password);
  return rules.length && rules.letter && rules.number;
}

export type UsernameProblem = "tooShort" | "tooLong" | "badChars";

/** 3 to 20 characters: Latin letters, numbers and underscores. Null when the username is well formed. */
export function usernameProblem(username: string): UsernameProblem | null {
  if (!/^[A-Za-z0-9_]*$/.test(username)) return "badChars";
  if (username.length > USERNAME_MAX) return "tooLong";
  if (username.length < USERNAME_MIN) return "tooShort";
  return null;
}
