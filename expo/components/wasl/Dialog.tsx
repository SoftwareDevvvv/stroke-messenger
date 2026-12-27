import { useEffect, useState } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { useReduceMotion } from "@/lib/motion";
import { useStrings } from "@/lib/preferences";
import { motion, radius, useDepth, useThemeColors } from "@/lib/theme";

import { Button } from "./Button";
import { Text } from "./Text";

export interface DialogProps {
  visible: boolean;
  title: string;
  body?: string;
  confirmLabel: string;
  onConfirm: () => void;
  cancelLabel?: string;
  onCancel: () => void;
  /** The confirm button is the destructive one. */
  destructive?: boolean;
  /** The confirm button shows a spinner and nothing can be pressed. */
  loading?: boolean;
}

/** A short question that needs an answer before anything else: for rare actions that cannot be undone. */
export function Dialog({ visible, title, body, confirmLabel, onConfirm, cancelLabel, onCancel, destructive = false, loading = false }: DialogProps) {
  const c = useThemeColors();
  const t = useStrings();
  const depth = useDepth();
  const reduceMotion = useReduceMotion();
  const [mounted, setMounted] = useState(visible);
  const shown = useSharedValue(0);
  const scale = useSharedValue(0.96);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      shown.value = withTiming(1, { duration: motion.fast });
      scale.value = reduceMotion ? 1 : withSpring(1, { dampingRatio: 1, duration: motion.slow });
      return;
    }
    scale.value = withTiming(reduceMotion ? 1 : 0.98, { duration: motion.fast });
    shown.value = withTiming(0, { duration: motion.fast }, (finished) => {
      if (finished) scheduleOnRN(setMounted, false);
    });
  }, [reduceMotion, scale, shown, visible]);

  const scrimStyle = useAnimatedStyle(() => ({ opacity: shown.value }));
  const cardStyle = useAnimatedStyle(() => ({ opacity: shown.value, transform: [{ scale: scale.value }] }));

  if (!mounted) return null;
  return (
    <Modal transparent visible statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={loading ? undefined : onCancel}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: c.scrim }, scrimStyle]}>
        <Pressable accessibilityLabel={t.common.cancel} disabled={loading} onPress={onCancel} style={{ flex: 1 }} />
      </Animated.View>
      <View pointerEvents="box-none" className="flex-1 items-center justify-center px-group">
        <Animated.View
          accessibilityRole="alert"
          accessibilityViewIsModal
          style={[{ width: "100%", maxWidth: 360, backgroundColor: c.card, borderRadius: radius.sheet, padding: 24 }, depth, cardStyle]}
        >
          <Text variant="heading" accessibilityRole="header">
            {title}
          </Text>
          {body ? (
            <Text variant="secondary" className="mt-2 text-muted-foreground">
              {body}
            </Text>
          ) : null}
          <View className="mt-6 gap-2">
            <Button label={confirmLabel} variant={destructive ? "destructive" : "primary"} loading={loading} onPress={onConfirm} />
            <Button label={cancelLabel ?? t.common.cancel} variant="quiet" disabled={loading} onPress={onCancel} />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}
