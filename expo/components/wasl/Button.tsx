import { ActivityIndicator, Pressable, type PressableProps } from "react-native";
import Animated from "react-native-reanimated";

import { type ThemeColors, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { Icon, type IconName } from "./Icon";
import { Text } from "./Text";
import { usePressScale } from "./usePressScale";

export type ButtonVariant = "primary" | "secondary" | "quiet" | "destructive";

export interface ButtonProps extends Omit<PressableProps, "children" | "style"> {
  label: string;
  variant?: ButtonVariant;
  icon?: IconName;
  /** Shows a spinner, keeps the label, and ignores presses. */
  loading?: boolean;
  /** Draws the pressed look without a finger on it, for the design gallery. */
  previewPressed?: boolean;
  /** Hug the label instead of filling the width. */
  compact?: boolean;
  className?: string;
}

const rest: Record<ButtonVariant, string> = {
  primary: "bg-primary active:bg-primary-pressed",
  secondary: "border border-border bg-card active:bg-secondary",
  quiet: "active:bg-secondary",
  destructive: "bg-destructive active:bg-destructive-pressed",
};
const pressed: Record<ButtonVariant, string> = {
  primary: "bg-primary-pressed",
  secondary: "border border-border bg-secondary",
  quiet: "bg-secondary",
  destructive: "bg-destructive-pressed",
};
const off: Record<ButtonVariant, string> = {
  primary: "bg-secondary",
  secondary: "border border-border bg-background",
  quiet: "",
  destructive: "bg-secondary",
};
const ink: Record<ButtonVariant, keyof ThemeColors> = {
  primary: "primaryForeground",
  secondary: "primary",
  quiet: "primary",
  destructive: "destructiveForeground",
};
const inkClass: Record<ButtonVariant, string> = {
  primary: "text-primary-foreground",
  secondary: "text-primary",
  quiet: "text-primary",
  destructive: "text-destructive-foreground",
};

export function Button({
  label,
  variant = "primary",
  icon,
  loading = false,
  disabled = false,
  previewPressed = false,
  compact = false,
  className,
  onPressIn,
  onPressOut,
  ...props
}: ButtonProps) {
  const c = useThemeColors();
  const press = usePressScale();
  const isOff = !!disabled && !loading;
  const tone: keyof ThemeColors = isOff ? "mutedForeground" : ink[variant];
  return (
    <Animated.View style={[press.style, compact ? { alignSelf: "flex-start" } : null]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: isOff || loading, busy: loading }}
        disabled={isOff || loading}
        onPressIn={(e) => {
          press.handlers.onPressIn();
          onPressIn?.(e);
        }}
        onPressOut={(e) => {
          press.handlers.onPressOut();
          onPressOut?.(e);
        }}
        className={cn(
          "min-h-[52px] flex-row items-center justify-center gap-2 rounded-control px-5 py-3",
          isOff ? off[variant] : previewPressed ? pressed[variant] : rest[variant],
          className,
        )}
        {...props}
      >
        {loading ? <ActivityIndicator size="small" color={c[tone]} /> : icon ? <Icon name={icon} size={20} tone={tone} /> : null}
        <Text weight="medium" align="center" className={cn("shrink", isOff ? "text-muted-foreground" : inkClass[variant])}>
          {label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}
