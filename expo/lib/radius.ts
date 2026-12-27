// Wasl corner radii; tailwind.config.ts maps them to rounded-tag / -control / -card / -bubble / -hero / -sheet.
// tag: small tags. control: inputs and buttons. bubble: message bubbles (bubbleTail on the corner nearest the
// sender's edge, last bubble of a group). sheet: bottom sheets and dialogs. card and hero keep the shared parts working.
export const radius = { tag: 6, control: 14, card: 20, bubble: 20, bubbleTail: 6, hero: 28, sheet: 28 } as const;

// A corner inside another, inset by `inset`, stays concentric with it.
export function innerRadius(outer: number, inset: number): number {
  return Math.max(0, outer - inset);
}
