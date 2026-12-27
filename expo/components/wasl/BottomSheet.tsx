import { type ReactNode, useEffect, useState } from "react";
import { Modal, Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { GestureDetector, GestureHandlerRootView, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { useReduceMotion } from "@/lib/motion";
import { useStrings } from "@/lib/preferences";
import { motion, radius, useDepth, useThemeColors } from "@/lib/theme";

import { Text } from "./Text";

export interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  /** A line under the title. */
  description?: string;
  children?: ReactNode;
}

/**
 * A sheet that rises from the bottom at the height of its content. Drag it down, tap outside, or press back to
 * close it. Children fill the width; pad text with the screen margin, and let rows run edge to edge.
 */
export function BottomSheet({ visible, onClose, title, description, children }: BottomSheetProps) {
  const c = useThemeColors();
  const t = useStrings();
  const depth = useDepth();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  const { height: windowHeight } = useWindowDimensions();
  // Stays mounted while the sheet travels back down.
  const [mounted, setMounted] = useState(visible);
  const y = useSharedValue(windowHeight);
  const scrim = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      y.value = reduceMotion ? 0 : windowHeight;
      y.value = withSpring(0, { dampingRatio: 1, duration: motion.slow });
      scrim.value = withTiming(1, { duration: motion.base });
      return;
    }
    scrim.value = withTiming(0, { duration: motion.fast });
    y.value = withTiming(reduceMotion ? 0 : windowHeight, { duration: motion.base }, (finished) => {
      if (finished) scheduleOnRN(setMounted, false);
    });
  }, [reduceMotion, scrim, visible, windowHeight, y]);

  const pan = usePanGesture({
    activeOffsetY: [-8, 8],
    onUpdate: (e) => {
      "worklet";
      // Follows the finger down; resists being pulled up past its resting place.
      y.value = e.translationY > 0 ? e.translationY : e.translationY / 6;
    },
    onDeactivate: (e) => {
      "worklet";
      if (e.translationY > 96 || e.velocityY > 900) {
        scheduleOnRN(onClose);
        return;
      }
      y.value = withSpring(0, { dampingRatio: 1, duration: motion.slow });
    },
  });

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  const scrimStyle = useAnimatedStyle(() => ({ opacity: scrim.value }));

  if (!mounted) return null;
  return (
    <Modal transparent visible statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={onClose}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: c.scrim }, scrimStyle]}>
          <Pressable accessibilityRole="button" accessibilityLabel={t.common.close} onPress={onClose} style={{ flex: 1 }} />
        </Animated.View>
        <View pointerEvents="box-none" style={{ flex: 1, justifyContent: "flex-end" }}>
          <GestureDetector gesture={pan}>
            <Animated.View
              accessibilityViewIsModal
              style={[
                {
                  backgroundColor: c.card,
                  borderTopLeftRadius: radius.sheet,
                  borderTopRightRadius: radius.sheet,
                  paddingBottom: insets.bottom + 20,
                  maxHeight: windowHeight - insets.top - 24,
                },
                depth,
                { borderBottomWidth: 0 },
                sheetStyle,
              ]}
            >
              <View className="items-center pb-2 pt-3">
                <View className="h-1 w-10 rounded-full bg-border" />
              </View>
              {title ? (
                <View className="gap-1 px-margin pb-item pt-2">
                  <Text variant="heading" accessibilityRole="header">
                    {title}
                  </Text>
                  {description ? (
                    <Text variant="secondary" className="text-muted-foreground">
                      {description}
                    </Text>
                  ) : null}
                </View>
              ) : null}
              {children}
            </Animated.View>
          </GestureDetector>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}
