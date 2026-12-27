import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { useReduceMotion } from "@/lib/motion";
import { fontFamily, motion, useThemeColors } from "@/lib/theme";

import { Stroke } from "./Stroke";

/**
 * The launch screen: the Stroke draws itself as one line, then the name appears under it in both scripts.
 * It covers the app until `ready`, then steps aside.
 */
export function LaunchScreen({ ready, fontsLoaded, onDone }: { ready: boolean; fontsLoaded: boolean; onDone: () => void }) {
  const c = useThemeColors();
  const reduceMotion = useReduceMotion();
  const cover = useSharedValue(1);
  const name = useSharedValue(0);

  useEffect(() => {
    if (fontsLoaded) name.value = withDelay(reduceMotion ? 0 : 450, withTiming(1, { duration: motion.slow }));
  }, [fontsLoaded, name, reduceMotion]);

  useEffect(() => {
    if (!ready) return;
    cover.value = withDelay(
      reduceMotion ? 300 : 1100,
      withTiming(0, { duration: motion.slow }, (finished) => {
        if (finished) scheduleOnRN(onDone);
      }),
    );
  }, [cover, onDone, ready, reduceMotion]);

  const coverStyle = useAnimatedStyle(() => ({ opacity: cover.value }));
  const nameStyle = useAnimatedStyle(() => ({ opacity: name.value }));
  const word = { fontFamily: fontFamily.semibold, fontSize: 24, lineHeight: 38, color: c.foreground } as const;

  return (
    <Animated.View
      accessible
      accessibilityLabel="Wasl"
      style={[StyleSheet.absoluteFill, { backgroundColor: c.background, alignItems: "center", justifyContent: "center" }, coverStyle]}
    >
      <Stroke variant="static" width={144} height={48} drawIn />
      <Animated.View style={[{ marginTop: 20, flexDirection: "row", alignItems: "center", gap: 12 }, nameStyle]}>
        {fontsLoaded ? (
          <>
            <Animated.Text allowFontScaling={false} style={word}>
              Wasl
            </Animated.Text>
            <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: c.mutedForeground }} />
            <Animated.Text allowFontScaling={false} style={word}>
              وصل
            </Animated.Text>
          </>
        ) : null}
      </Animated.View>
    </Animated.View>
  );
}
