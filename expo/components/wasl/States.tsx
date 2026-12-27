import { useEffect } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import { useReduceMotion } from "@/lib/motion";
import { useStrings } from "@/lib/preferences";
import { motion } from "@/lib/theme";

import { Button } from "./Button";
import { Icon } from "./Icon";
import { Stroke } from "./Stroke";
import { Text } from "./Text";

export interface EmptyStateProps {
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** Nothing here yet: the Stroke as one continuous line, a line of text, and the action that fills the list. */
export function EmptyState({ title, body, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View className="items-center gap-inset px-group py-pause">
      <Stroke variant="static" width={120} height={40} />
      <View className="items-center gap-1">
        <Text variant="heading" align="center">
          {title}
        </Text>
        {body ? (
          <Text variant="secondary" align="center" className="text-muted-foreground">
            {body}
          </Text>
        ) : null}
      </View>
      {actionLabel && onAction ? <Button label={actionLabel} variant="secondary" compact onPress={onAction} /> : null}
    </View>
  );
}

export interface ErrorStateProps {
  title?: string;
  body?: string;
  onRetry: () => void;
  /** The retry is running. */
  retrying?: boolean;
}

/** Something failed to load: what happened in plain words, and a way to try again. */
export function ErrorState({ title, body, onRetry, retrying = false }: ErrorStateProps) {
  const t = useStrings();
  return (
    <View accessibilityRole="alert" className="items-center gap-inset px-group py-pause">
      <Icon name="warning" size={32} tone="destructive" />
      <View className="items-center gap-1">
        <Text variant="heading" align="center">
          {title ?? t.error.title}
        </Text>
        <Text variant="secondary" align="center" className="text-muted-foreground">
          {body ?? t.error.body}
        </Text>
      </View>
      <Button label={t.common.retry} icon="retry" variant="secondary" compact loading={retrying} onPress={onRetry} />
    </View>
  );
}

/** A band across the top of a screen while the phone has no connection. It opens and closes in place. */
export function OfflineBanner({ visible }: { visible: boolean }) {
  const t = useStrings();
  const reduceMotion = useReduceMotion();
  const open = useSharedValue(visible ? 1 : 0);
  useEffect(() => {
    open.value = reduceMotion ? (visible ? 1 : 0) : withSpring(visible ? 1 : 0, motion.spring);
  }, [open, reduceMotion, visible]);
  const style = useAnimatedStyle(() => ({ opacity: open.value, maxHeight: open.value * 96 }));
  return (
    <Animated.View
      accessibilityRole="alert"
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? "yes" : "no-hide-descendants"}
      style={[{ overflow: "hidden" }, style]}
    >
      <View className="min-h-[48px] flex-row items-center gap-item bg-secondary px-margin py-2">
        <Icon name="offline" size={20} />
        <View className="flex-1 flex-row flex-wrap items-center gap-x-2">
          <Text variant="secondary" weight="medium">
            {t.offline.title}
          </Text>
          <Text variant="secondary" className="text-muted-foreground">
            {t.offline.body}
          </Text>
        </View>
      </View>
    </Animated.View>
  );
}
