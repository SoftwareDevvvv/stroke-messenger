import { useEffect, useSyncExternalStore } from "react";
import { AccessibilityInfo, Pressable, StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { useReduceMotion } from "@/lib/motion";
import { motion, radius, useDepth, useThemeColors } from "@/lib/theme";

import { Icon, type IconName } from "./Icon";
import { Text } from "./Text";

export type ToastKind = "info" | "success" | "error";
export type ToastOptions = {
  /** One short line. */
  message: string;
  kind?: ToastKind;
  /** A way back, such as Undo. */
  action?: { label: string; onPress: () => void };
  /** Milliseconds on screen: 3000 by default, 5000 with an action. */
  duration?: number;
};

type Item = ToastOptions & { id: number };
type Snapshot = { item: Item | null; leaving: boolean; lift: number };

let snapshot: Snapshot = { item: null, leaving: false, lift: 0 };
let nextId = 1;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function publish(next: Partial<Snapshot>) {
  snapshot = { ...snapshot, ...next };
  for (const notify of listeners) notify();
}
function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}
const read = () => snapshot;

/** Shows a toast from anywhere. A new one takes the place of the one on screen. */
export const toast = {
  show(options: ToastOptions) {
    clearTimeout(timer);
    const item: Item = { ...options, id: nextId++ };
    publish({ item, leaving: false });
    AccessibilityInfo.announceForAccessibility(options.message);
    timer = setTimeout(() => toast.dismiss(item.id), options.duration ?? (options.action ? 5000 : 3000));
  },
  dismiss(id?: number) {
    if (!snapshot.item || (id !== undefined && snapshot.item.id !== id)) return;
    clearTimeout(timer);
    publish({ leaving: true });
  },
  /** How far toasts sit above the bottom edge, set by whatever is pinned there (the tab bar). */
  setLift(lift: number) {
    if (snapshot.lift !== lift) publish({ lift });
  },
};

function gone(id: number) {
  if (snapshot.item?.id === id) publish({ item: null, leaving: false });
}

const glyph: Record<ToastKind, IconName> = { info: "info", success: "success", error: "warning" };

/** Mounted once, last in the root layout. */
export function ToastHost() {
  const { item, leaving, lift } = useSyncExternalStore(subscribe, read, read);
  const insets = useSafeAreaInsets();
  if (!item) return null;
  return (
    <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { justifyContent: "flex-end", paddingBottom: insets.bottom + lift + 12 }]}>
      <ToastView key={item.id} item={item} leaving={leaving} />
    </View>
  );
}

function ToastView({ item, leaving }: { item: Item; leaving: boolean }) {
  const c = useThemeColors();
  const depth = useDepth();
  const reduceMotion = useReduceMotion();
  const y = useSharedValue(reduceMotion ? 0 : 24);
  const opacity = useSharedValue(0);
  const id = item.id;

  useEffect(() => {
    y.value = withSpring(0, { dampingRatio: 1, duration: motion.slow });
    opacity.value = withTiming(1, { duration: motion.fast });
  }, [opacity, y]);

  useEffect(() => {
    if (!leaving) return;
    if (!reduceMotion) y.value = withTiming(16, { duration: motion.base });
    opacity.value = withTiming(0, { duration: motion.fast }, (finished) => {
      if (finished) scheduleOnRN(gone, id);
    });
  }, [id, leaving, opacity, reduceMotion, y]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ translateY: y.value }] }));
  const kind = item.kind ?? "info";
  return (
    <Animated.View
      accessibilityRole="alert"
      style={[
        {
          alignSelf: "center",
          maxWidth: 420,
          marginHorizontal: 20,
          minHeight: 52,
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          paddingStart: 16,
          paddingEnd: item.action ? 4 : 16,
          paddingVertical: 4,
          borderRadius: radius.control,
          backgroundColor: c.card,
        },
        depth,
        style,
      ]}
    >
      <Icon name={glyph[kind]} size={20} tone={kind === "error" ? "destructive" : kind === "success" ? "success" : "primary"} />
      <Text variant="secondary" weight="medium" className="shrink py-2">
        {item.message}
      </Text>
      {item.action ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={item.action.label}
          onPress={() => {
            item.action?.onPress();
            toast.dismiss(id);
          }}
          className="min-h-[44px] min-w-[48px] items-center justify-center rounded-control px-3 active:bg-secondary"
        >
          <Text variant="secondary" weight="semibold" className="text-primary">
            {item.action.label}
          </Text>
        </Pressable>
      ) : null}
    </Animated.View>
  );
}
