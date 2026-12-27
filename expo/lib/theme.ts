import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet, type ViewStyle } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
// 4 pt grid, 20 pt screen margins.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#F6F7FB",
    foreground: "#151938",
    card: "#FFFFFF",
    cardForeground: "#151938",
    primary: "#2E3A9F",
    primaryPressed: "#252F84",
    primaryForeground: "#FFFFFF",
    secondary: "#E9EBF5",
    secondaryForeground: "#151938",
    muted: "#E9EBF5",
    mutedForeground: "#595F7D",
    destructive: "#B8323F",
    destructivePressed: "#9C2935",
    destructiveForeground: "#FFFFFF",
    border: "#DDE0EC",
    input: "#FFFFFF",
    bubbleOut: "#2E3A9F",
    bubbleOutForeground: "#FFFFFF",
    bubbleIn: "#E9EBF5",
    attention: "#F2B23E",
    attentionForeground: "#151938",
    success: "#16724F",
    scrim: "rgba(21,25,56,0.42)",
    depthRing: "rgba(21,25,56,0.08)",
  },
  dark: {
    background: "#0E1027",
    foreground: "#EEF0FF",
    card: "#181B38",
    cardForeground: "#EEF0FF",
    primary: "#98A3FF",
    primaryPressed: "#808CF0",
    primaryForeground: "#0E1027",
    secondary: "#23264A",
    secondaryForeground: "#EEF0FF",
    muted: "#23264A",
    mutedForeground: "#A6ABCB",
    destructive: "#FF8088",
    destructivePressed: "#EB6C75",
    destructiveForeground: "#0E1027",
    border: "#2E3259",
    input: "#181B38",
    bubbleOut: "#3D49B8",
    bubbleOutForeground: "#FFFFFF",
    bubbleIn: "#23264A",
    attention: "#F2B23E",
    attentionForeground: "#151938",
    success: "#5FD0A2",
    scrim: "rgba(4,5,16,0.62)",
    depthRing: "rgba(255,255,255,0.10)",
  },
} as const;

/** Call screens are dark in both appearances. */
export const callColors = palette.dark;

/** Type scale in pt. Line height is size x 1.4 for Latin and x 1.6 for Arabic (see components/wasl/Text). */
export const typeScale = { display: 32, title: 24, heading: 18, body: 16, secondary: 14, meta: 12 } as const;
export const lineHeightRatio = { latin: 1.4, arabic: 1.6 } as const;
/** Readex Pro, loaded in app/_layout.tsx. Weight is chosen by family, never by fontWeight. */
export const fontFamily = {
  regular: "ReadexPro_400Regular",
  medium: "ReadexPro_500Medium",
  semibold: "ReadexPro_600SemiBold",
} as const;

/** The Stroke is always this thick. */
export const strokeWidth = 3;
/** Smallest touch target in pt. */
export const touchTarget = 48;

/** Motion: 150-250 ms, a gentle spring, only in response to an action or a live state. */
export const motion = {
  fast: 150,
  base: 200,
  slow: 250,
  spring: { dampingRatio: 1, duration: 250 },
  springSoft: { dampingRatio: 0.9, duration: 250 },
} as const;

/** Initial-letter avatar grounds: muted tones at one lightness, text in the theme's ink. */
export const avatarTones = {
  light: ["#D9DDF3", "#D8EAE2", "#EFE2CD", "#EEDBE1", "#D8E7F0", "#E5DDF1"],
  dark: ["#2F3566", "#24463D", "#4A3E28", "#4B2E3A", "#274255", "#3D3162"],
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};

/** Depth, only for sheets, toasts and floating call controls: a faint ring, and in light a low soft shadow. */
export function useDepth(): ViewStyle {
  const scheme = useAppColorScheme();
  const c = palette[scheme];
  if (scheme === "dark") return { borderWidth: hairline, borderColor: c.depthRing };
  return {
    borderWidth: hairline,
    borderColor: c.depthRing,
    shadowColor: c.foreground,
    shadowOpacity: 0.14,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  };
}
