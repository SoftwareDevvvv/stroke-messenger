import { Children } from "react";
import { Platform, Text as RNText, type TextProps as RNTextProps } from "react-native";

import { hasArabic } from "@/lib/i18n";
import { usePreferences } from "@/lib/preferences";
import { fontFamily, lineHeightRatio, typeScale } from "@/lib/theme";
import { cn } from "@/lib/utils";

export type TextVariant = keyof typeof typeScale;
export type TextWeight = keyof typeof fontFamily;

export interface TextProps extends RNTextProps {
  /** display 32, title 24, heading 18, body 16, secondary 14, meta 12. */
  variant?: TextVariant;
  /** 400, 500 or 600. Display, title and heading default to semibold. */
  weight?: TextWeight;
  /** start follows the layout direction, whatever script the text is in. */
  align?: "start" | "center" | "end";
}

const defaultWeight: Record<TextVariant, TextWeight> = {
  display: "semibold",
  title: "semibold",
  heading: "semibold",
  body: "regular",
  secondary: "regular",
  meta: "regular",
};

function textOf(children: unknown): string {
  return Children.toArray(children as never)
    .filter((child) => typeof child === "string" || typeof child === "number")
    .join("");
}

/** Readex Pro text on the Wasl scale. Arabic gets the taller line height; system text scaling is left on. */
export function Text({ variant = "body", weight, align = "start", className, style, children, ...props }: TextProps) {
  const { language, isRTL } = usePreferences();
  const size = typeScale[variant];
  const arabic = language === "ar" || hasArabic(textOf(children));
  const ratio = arabic ? lineHeightRatio.arabic : lineHeightRatio.latin;
  // A phone swaps left and right in a right-to-left layout by itself; the browser does not.
  const flip = Platform.OS === "web" && isRTL;
  const textAlign =
    align === "center" ? "center" : (align === "start") !== flip ? "left" : "right";
  return (
    <RNText
      className={cn("text-foreground", className)}
      style={[
        { fontFamily: fontFamily[weight ?? defaultWeight[variant]], fontSize: size, lineHeight: Math.round(size * ratio), textAlign },
        style,
      ]}
      {...props}
    >
      {children}
    </RNText>
  );
}
