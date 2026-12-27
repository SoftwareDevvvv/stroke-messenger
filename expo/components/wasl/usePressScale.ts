import { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import { useReduceMotion } from "@/lib/motion";
import { motion } from "@/lib/theme";

/** The small dip a control makes under the finger. Spread `handlers` on the Pressable and `style` on an Animated.View. */
export function usePressScale(to = 0.97) {
  const reduceMotion = useReduceMotion();
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const handlers = {
    onPressIn: () => {
      if (!reduceMotion) scale.value = withSpring(to, motion.spring);
    },
    onPressOut: () => {
      scale.value = withSpring(1, motion.spring);
    },
  };
  return { style, handlers };
}
