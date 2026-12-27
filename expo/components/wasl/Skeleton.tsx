import { useEffect } from "react";
import { type DimensionValue, View } from "react-native";
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";

import { useReduceMotion } from "@/lib/motion";
import { radius, useThemeColors } from "@/lib/theme";

export interface SkeletonProps {
  width?: DimensionValue;
  height?: number;
  /** A circle of `height`, for an avatar. */
  circle?: boolean;
}

/** A quiet block in the shape of what is loading. It breathes while it waits, and holds still under Reduce Motion. */
export function Skeleton({ width = "100%", height = 14, circle = false }: SkeletonProps) {
  const c = useThemeColors();
  const reduceMotion = useReduceMotion();
  const pulse = useSharedValue(1);
  useEffect(() => {
    if (reduceMotion) {
      pulse.value = 1;
      return;
    }
    pulse.value = withRepeat(withTiming(0.45, { duration: 800, easing: Easing.inOut(Easing.quad) }), -1, true);
    return () => cancelAnimation(pulse);
  }, [pulse, reduceMotion]);
  const style = useAnimatedStyle(() => ({ opacity: pulse.value }));
  return (
    <Animated.View
      style={[
        {
          width: circle ? height : width,
          height,
          borderRadius: circle ? height / 2 : radius.tag,
          backgroundColor: c.secondary,
        },
        style,
      ]}
    />
  );
}

/** The loading shape of a list row with an avatar. */
export function SkeletonRow() {
  return (
    <View accessible accessibilityRole="progressbar" className="min-h-[64px] flex-row items-center gap-item px-margin py-2">
      <Skeleton circle height={48} />
      <View className="flex-1 gap-2">
        <Skeleton width="46%" height={14} />
        <Skeleton width="78%" height={12} />
      </View>
    </View>
  );
}
