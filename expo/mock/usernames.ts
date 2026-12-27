// Usernames that already belong to someone in the prototype.
export const takenUsernames = ["admin", "noura"];

export function isUsernameTaken(username: string): boolean {
  return takenUsernames.includes(username.trim().toLowerCase());
}
