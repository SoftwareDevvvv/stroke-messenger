import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";

import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { Icon } from "./Icon";
import { Text } from "./Text";

export interface ListRowProps {
  title: string;
  subtitle?: string;
  /** Small text at the end of the title line, such as a time. */
  meta?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  /** Shows the forward arrow, mirrored in Arabic. */
  chevron?: boolean;
  onPress?: () => void;
  disabled?: boolean;
  /** A spinner in place of the trailing part. */
  loading?: boolean;
  /** Replaces the subtitle with this message and a warning icon. */
  error?: string;
  /** The inset divider under the row; leave it off on the last row of a list. */
  divider?: boolean;
  previewPressed?: boolean;
}

/** An open list row: no card, a divider inset to the text. */
export function ListRow({
  title,
  subtitle,
  meta,
  leading,
  trailing,
  chevron = false,
  onPress,
  disabled = false,
  loading = false,
  error,
  divider = true,
  previewPressed = false,
}: ListRowProps) {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityState={{ disabled, busy: loading }}
      disabled={disabled || loading || !onPress}
      onPress={onPress}
      className={cn("flex-row items-center ps-margin", onPress && "active:bg-secondary", previewPressed && "bg-secondary")}
    >
      {leading ? <View className={cn("me-item", disabled && "opacity-50")}>{leading}</View> : null}
      <View
        className={cn(
          "min-h-[64px] flex-1 flex-row items-center gap-3 py-3 pe-margin",
          divider && "border-b-hairline border-border",
        )}
      >
        <View className="min-w-0 flex-1 gap-0.5">
          <View className="flex-row items-center gap-2">
            <Text weight="medium" numberOfLines={1} className={cn("min-w-0 flex-1", disabled && "text-muted-foreground")}>
              {title}
            </Text>
            {meta ? (
              <Text variant="meta" className="text-muted-foreground">
                {meta}
              </Text>
            ) : null}
          </View>
          {error ? (
            <View className="flex-row items-center gap-1.5">
              <Icon name="warning" size={16} tone="destructive" />
              <Text variant="secondary" numberOfLines={1} className="min-w-0 flex-1 text-destructive">
                {error}
              </Text>
            </View>
          ) : subtitle ? (
            <Text variant="secondary" numberOfLines={1} className="text-muted-foreground">
              {subtitle}
            </Text>
          ) : null}
        </View>
        {loading ? <ActivityIndicator size="small" color={c.mutedForeground} /> : trailing}
        {chevron && !loading ? <Icon name="forward" size={18} tone="mutedForeground" /> : null}
      </View>
    </Pressable>
  );
}
