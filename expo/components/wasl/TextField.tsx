import { type ReactNode, type Ref, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  TextInput,
  type TextInputInstance,
  type TextInputProps,
  View,
} from "react-native";

import { usePreferences, useStrings } from "@/lib/preferences";
import { fontFamily, typeScale, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { Icon } from "./Icon";
import { Text } from "./Text";

export interface TextFieldProps extends Omit<TextInputProps, "style"> {
  label?: string;
  /** A quiet line under the field. */
  helper?: string;
  /** Turns the field to its error state and replaces the helper. Said in words and with an icon, not only in red. */
  error?: string;
  disabled?: boolean;
  /** A spinner at the end of the field, while a value is being checked. */
  loading?: boolean;
  leading?: ReactNode;
  trailing?: ReactNode;
  /** search: a filled field with no border. */
  appearance?: "outline" | "search";
  ref?: Ref<TextInputInstance>;
}

export function TextField({
  label,
  helper,
  error,
  disabled = false,
  loading = false,
  leading,
  trailing,
  appearance = "outline",
  onFocus,
  onBlur,
  ref,
  ...props
}: TextFieldProps) {
  const c = useThemeColors();
  const { isRTL } = usePreferences();
  const [focused, setFocused] = useState(false);
  const outline = appearance === "outline";
  return (
    <View className="gap-2">
      {label ? (
        <Text variant="secondary" weight="medium" className={disabled ? "text-muted-foreground" : undefined}>
          {label}
        </Text>
      ) : null}
      <View
        className={cn(
          "min-h-[52px] flex-row items-center rounded-control",
          outline ? "border bg-input" : "border border-secondary bg-secondary",
          outline && (error ? "border-destructive" : focused ? "border-primary" : "border-border"),
          !outline && focused && "border-primary",
          disabled && "border-border bg-secondary",
        )}
      >
        {leading ? <View className="ps-4">{leading}</View> : null}
        <TextInput
          ref={ref}
          editable={!disabled}
          accessibilityLabel={label ?? props.placeholder}
          accessibilityState={{ disabled }}
          placeholderTextColor={c.mutedForeground}
          selectionColor={c.primary}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          className="min-h-[50px] flex-1 px-4 py-3"
          style={[
            {
              fontFamily: fontFamily.regular,
              fontSize: typeScale.body,
              color: disabled ? c.mutedForeground : c.foreground,
            },
            // A phone lines the text up by its own script; the browser needs telling.
            Platform.OS === "web" ? { textAlign: isRTL ? "right" : "left" } : null,
            // The browser's own focus ring is replaced by the field's border.
            Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : null,
          ]}
          {...props}
        />
        {loading ? (
          <View className="h-12 w-12 items-center justify-center">
            <ActivityIndicator size="small" color={c.mutedForeground} />
          </View>
        ) : (
          trailing
        )}
      </View>
      {error ? (
        <View className="flex-row items-center gap-2" accessibilityRole="alert">
          <Icon name="warning" size={16} tone="destructive" />
          <Text variant="secondary" className="flex-1 text-destructive">
            {error}
          </Text>
        </View>
      ) : helper ? (
        <Text variant="secondary" className="text-muted-foreground">
          {helper}
        </Text>
      ) : null}
    </View>
  );
}

/** A text field that hides what is typed, with a button to show it. */
export function PasswordField(props: Omit<TextFieldProps, "trailing" | "secureTextEntry" | "appearance">) {
  const t = useStrings();
  const [shown, setShown] = useState(false);
  return (
    <TextField
      {...props}
      secureTextEntry={!shown}
      autoCapitalize="none"
      autoCorrect={false}
      textContentType="password"
      trailing={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={shown ? t.common.hidePassword : t.common.showPassword}
          disabled={props.disabled}
          onPress={() => setShown((v) => !v)}
          className="h-12 w-12 items-center justify-center rounded-control active:bg-secondary"
        >
          <Icon name={shown ? "eyeOff" : "eye"} size={22} tone="mutedForeground" filled={shown} />
        </Pressable>
      }
    />
  );
}

/** A filled search field with a clear button once something is typed. */
export function SearchField({
  value,
  onChangeText,
  ...props
}: Omit<TextFieldProps, "leading" | "trailing" | "appearance" | "label">) {
  const t = useStrings();
  return (
    <TextField
      {...props}
      value={value}
      onChangeText={onChangeText}
      appearance="search"
      returnKeyType="search"
      autoCorrect={false}
      accessibilityLabel={props.placeholder ?? t.common.search}
      leading={<Icon name="search" size={20} tone="mutedForeground" />}
      trailing={
        value ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.common.clear}
            onPress={() => onChangeText?.("")}
            className="h-12 w-12 items-center justify-center rounded-control active:opacity-60"
          >
            <Icon name="clear" size={20} tone="mutedForeground" filled />
          </Pressable>
        ) : null
      }
    />
  );
}
