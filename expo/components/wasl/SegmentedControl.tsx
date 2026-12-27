import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import { tick } from "@/lib/haptics";
import { useReduceMotion } from "@/lib/motion";
import { usePreferences } from "@/lib/preferences";
import { innerRadius, motion, radius, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { Text } from "./Text";

export interface SegmentedControlProps<T extends string> {
  options: { label: string; value: T }[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
}

const INSET = 4;

/** A few views of one thing. The selected segment sits on a lighter surface, in a heavier weight. */
export function SegmentedControl<T extends string>({ options, value, onChange, disabled = false, accessibilityLabel }: SegmentedControlProps<T>) {
  const c = useThemeColors();
  const { isRTL } = usePreferences();
  const reduceMotion = useReduceMotion();
  const [trackWidth, setTrackWidth] = useState(0);
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  const cell = trackWidth > 0 ? (trackWidth - INSET * 2) / options.length : 0;
  const target = cell * (isRTL ? options.length - 1 - index : index);
  const x = useSharedValue(target);
  const placed = useSharedValue(false);
  useEffect(() => {
    if (cell === 0) return;
    if (!placed.value || reduceMotion) {
      placed.value = true;
      x.value = target;
      return;
    }
    x.value = withSpring(target, motion.spring);
  }, [cell, placed, reduceMotion, target, x]);
  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
      className={cn("min-h-[48px] flex-row rounded-control bg-secondary", disabled && "opacity-50")}
      style={{ padding: INSET }}
    >
      {cell > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: "absolute",
              left: INSET,
              top: INSET,
              bottom: INSET,
              width: cell,
              borderRadius: innerRadius(radius.control, INSET),
              backgroundColor: c.card,
            },
            thumb,
          ]}
        />
      ) : null}
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityLabel={option.label}
            accessibilityState={{ selected, disabled }}
            disabled={disabled}
            onPress={() => {
              if (selected) return;
              tick();
              onChange(option.value);
            }}
            className="min-h-[40px] flex-1 items-center justify-center px-2 active:opacity-70"
          >
            <Text
              variant="secondary"
              weight={selected ? "semibold" : "regular"}
              align="center"
              className={selected ? "text-primary" : "text-muted-foreground"}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
