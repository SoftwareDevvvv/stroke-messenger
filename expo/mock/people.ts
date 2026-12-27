// Mock people for the prototype. Real contacts replace this file later.
export type MockPerson = {
  id: string;
  name: string;
  username: string;
  online: boolean;
};

export const people: MockPerson[] = [
  { id: "noura", name: "Noura Al-Harbi", username: "noura.alharbi", online: true },
  { id: "fahad", name: "فهد العتيبي", username: "fahad_o", online: false },
  { id: "reem", name: "Reem Al-Qahtani", username: "reem.q", online: true },
  { id: "abdullah", name: "عبدالله بن سلطان الدوسري", username: "abdullah.d", online: false },
  { id: "omar", name: "Omar Haddad", username: "omar.h", online: true },
  { id: "lina", name: "Lina Marchetti-Vandenberghe", username: "lina.mv", online: false },
];

export const sampleLines = {
  short: "تمام، أشوفك الساعة 7",
  mixed: "حجزت الطاولة في Najd Village الساعة 8:30",
  long: "I just landed in Riyadh. The flight was delayed almost two hours, so I'll go straight to the hotel and call you once I've checked in.",
};
