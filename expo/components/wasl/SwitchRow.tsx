import { ActivityIndicator, Platform, Pressable, Switch, View } from "react-native";

import { tick } from "@/lib/haptics";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { Text } from "./Text";

export interface SwitchRowProps {
  label: string;
  detail?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  /** A spinner in place of the switch while the change is being saved. */
  loading?: boolean;
  /** Said under the label, with the switch left as it was. */
  error?: string;
  divider?: boolean;
}

/** A settings row with the platform's own switch. The whole row toggles it. */
export function SwitchRow({ label, detail, value, onChange, disabled = false, loading = false, error, divider = true }: SwitchRowProps) {
  const c = useThemeColors();
  const toggle = (next: boolean) => {
    tick();
    onChange(next);
  };
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={error ?? detail}
      accessibilityState={{ checked: value, disabled, busy: loading }}
      disabled={disabled || loading}
      onPress={() => toggle(!value)}
      className="ps-margin active:bg-secondary"
    >
      <View
        className={cn(
          "min-h-[56px] flex-row items-center gap-3 py-2 pe-margin",
          divider && "border-b-hairline border-border",
        )}
      >
        <View className="min-w-0 flex-1 gap-0.5">
          <Text className={disabled ? "text-muted-foreground" : undefined}>{label}</Text>
          {error ? (
            <Text variant="secondary" className="text-destructive">
              {error}
            </Text>
          ) : detail ? (
            <Text variant="secondary" className="text-muted-foreground">
              {detail}
            </Text>
          ) : null}
        </View>
        {loading ? (
          <View className="h-8 w-[52px] items-center justify-center">
            <ActivityIndicator size="small" color={c.mutedForeground} />
          </View>
        ) : (
          // The row is the control; the switch only shows the value, so a tap is never counted twice.
          <View pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
            <Switch
              value={value}
              disabled={disabled}
              trackColor={{ false: c.border, true: c.primary }}
              thumbColor={Platform.OS === "ios" ? undefined : value ? c.primaryForeground : c.card}
              ios_backgroundColor={c.border}
              {...(Platform.OS === "web" ? ({ activeThumbColor: c.primaryForeground } as object) : null)}
            />
          </View>
        )}
      </View>
    </Pressable>
  );
}
