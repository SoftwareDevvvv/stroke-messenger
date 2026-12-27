import { View } from "react-native";

import { useStrings } from "@/lib/preferences";
import { avatarTones, fontFamily, type ThemeColors, useAppColorScheme, useThemeColors } from "@/lib/theme";

import { Text } from "./Text";

export interface AvatarProps {
  name: string;
  size?: 32 | 40 | 48 | 64 | 96;
  /** Shows the presence dot. Screen readers hear "Online"; no dot means offline. */
  online?: boolean;
  /** The surface the avatar sits on, so the dot's ring matches it. */
  on?: Extract<keyof ThemeColors, "background" | "card">;
}

function toneIndex(name: string, count: number): number {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum = (sum + name.charCodeAt(i) * (i + 1)) % 997;
  return sum % count;
}

/** A circle with the person's first letter on a muted tone, and an optional presence dot. */
export function Avatar({ name, size = 48, online = false, on = "background" }: AvatarProps) {
  const t = useStrings();
  const c = useThemeColors();
  const tones = avatarTones[useAppColorScheme()];
  const initial = Array.from(name.trim())[0]?.toUpperCase() ?? "";
  const dot = Math.max(10, Math.round(size * 0.26));
  const ring = 2;
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={online ? `${name}, ${t.common.online}` : name}
      style={{ width: size, height: size }}
    >
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: tones[toneIndex(name, tones.length)],
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          allowFontScaling={false}
          align="center"
          style={{ fontFamily: fontFamily.medium, fontSize: Math.round(size * 0.4), lineHeight: Math.round(size * 0.62) }}
        >
          {initial}
        </Text>
      </View>
      {online ? (
        <View
          style={{
            position: "absolute",
            end: -ring / 2,
            bottom: -ring / 2,
            width: dot + ring * 2,
            height: dot + ring * 2,
            borderRadius: (dot + ring * 2) / 2,
            borderWidth: ring,
            borderColor: c[on],
            backgroundColor: c.success,
          }}
        />
      ) : null}
    </View>
  );
}
