import { expect, test } from "bun:test";

import { isUsernameTaken } from "../mock/usernames";
import { isEmail, passwordIsStrong, passwordRules, usernameProblem } from "./validation";

test("a username is 3 to 20 characters", () => {
  expect(usernameProblem("ab")).toBe("tooShort");
  expect(usernameProblem("abc")).toBeNull();
  expect(usernameProblem("a".repeat(20))).toBeNull();
  expect(usernameProblem("a".repeat(21))).toBe("tooLong");
});

test("a username takes only letters, numbers and underscores", () => {
  expect(usernameProblem("reem_q9")).toBeNull();
  expect(usernameProblem("reem.q")).toBe("badChars");
  expect(usernameProblem("reem q")).toBe("badChars");
  expect(usernameProblem("ريم")).toBe("badChars");
});

test("admin and noura are taken, whatever the capitals", () => {
  expect(isUsernameTaken("admin")).toBe(true);
  expect(isUsernameTaken("Noura")).toBe(true);
  expect(isUsernameTaken("noura_h")).toBe(false);
});

test("password requirements tick off one by one", () => {
  expect(passwordRules("")).toEqual({ length: false, letter: false, number: false });
  expect(passwordRules("abc")).toEqual({ length: false, letter: true, number: false });
  expect(passwordRules("abc12345")).toEqual({ length: true, letter: true, number: true });
  expect(passwordIsStrong("abcdefgh")).toBe(false);
  expect(passwordIsStrong("wasl1234")).toBe(true);
});

test("email needs a name, an @ and a domain", () => {
  expect(isEmail(" noura@wasl.app ")).toBe(true);
  expect(isEmail("noura@wasl")).toBe(false);
  expect(isEmail("noura")).toBe(false);
});
