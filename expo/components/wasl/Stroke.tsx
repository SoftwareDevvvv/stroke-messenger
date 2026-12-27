import { useEffect, useMemo } from "react";
import { Platform, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

import { useReduceMotion } from "@/lib/motion";
import { usePreferences } from "@/lib/preferences";
import { motion, strokeWidth, type ThemeColors, useThemeColors } from "@/lib/theme";

/**
 * The Stroke: Wasl's one signature element, a rounded 3 pt line that always means connection.
 *
 * tab: sits under the active tab, glides and stretches to the next one.
 * typing: a short stroke that ripples.
 * connecting: draws itself from one avatar to the other.
 * waveform: the live line of a connected audio call.
 * reconnecting: breaks into dashes, then rejoins.
 * static: one continuous line, for empty states and the launch screen.
 *
 * Use it nowhere else.
 */
export type StrokeVariant = "tab" | "typing" | "connecting" | "waveform" | "reconnecting" | "static";

export interface StrokeProps {
  variant: StrokeVariant;
  /** Width in pt. Each variant has its own default. */
  width?: number;
  /** Height in pt of the box the line moves in. The line itself is always 3 pt. */
  height?: number;
  /** A colour token. Defaults to primary. */
  tone?: keyof ThemeColors;
  /** A fixed colour, for the always-dark call screens. */
  color?: string;
  /** False holds the line still. */
  active?: boolean;
  /** tab: the selected tab, counted from the start edge. */
  index?: number;
  /** tab: how many tabs share the width. */
  count?: number;
  /** tab: length of the line under one tab. */
  length?: number;
  /** waveform: 0 to 1, how loud the voice is right now. Left out, the line moves by itself. */
  level?: number;
  /** static: draw the line once when it appears. */
  drawIn?: boolean;
  /** Read by screen readers. Left out, the line is decoration and is skipped. */
  accessibilityLabel?: string;
}

const AnimatedPath = Animated.createAnimatedComponent(Path);
const TAU = Math.PI * 2;
const PAD = strokeWidth / 2 + 0.5;

const defaults: Record<StrokeVariant, { width: number; height: number }> = {
  tab: { width: 320, height: strokeWidth },
  typing: { width: 36, height: 16 },
  connecting: { width: 120, height: 28 },
  waveform: { width: 240, height: 44 },
  reconnecting: { width: 120, height: 12 },
  static: { width: 120, height: 40 },
};

export function Stroke(props: StrokeProps) {
  const c = useThemeColors();
  const { isRTL } = usePreferences();
  const { variant, accessibilityLabel } = props;
  const width = props.width ?? defaults[variant].width;
  const height = props.height ?? defaults[variant].height;
  const color = props.color ?? c[props.tone ?? "primary"];
  const shared = { width, height, color, active: props.active ?? true };
  return (
    <View
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityLabel ? "image" : undefined}
      accessibilityElementsHidden={!accessibilityLabel}
      importantForAccessibility={accessibilityLabel ? "yes" : "no-hide-descendants"}
      pointerEvents="none"
      // The line runs from the start edge to the end edge, so it mirrors in Arabic. The tab line places itself.
      style={{ width, height, transform: variant !== "tab" && isRTL ? [{ scaleX: -1 }] : undefined }}
    >
      {variant === "tab" ? (
        <TabStroke {...shared} index={props.index ?? 0} count={props.count ?? 1} length={props.length ?? 28} rtl={isRTL} />
      ) : variant === "typing" ? (
        <TypingStroke {...shared} />
      ) : variant === "connecting" ? (
        <ConnectingStroke {...shared} />
      ) : variant === "waveform" ? (
        <WaveformStroke {...shared} level={props.level} />
      ) : variant === "reconnecting" ? (
        <ReconnectingStroke {...shared} />
      ) : (
        <StaticStroke {...shared} drawIn={props.drawIn ?? false} />
      )}
    </View>
  );
}

type Shared = { width: number; height: number; color: string; active: boolean };

const line = { fill: "none", strokeWidth, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** A looping 0 to 1 clock; it stays at `rest` while paused or under Reduce Motion. */
function useLoop(duration: number, running: boolean, rest = 0) {
  const t = useSharedValue(rest);
  useEffect(() => {
    if (!running) {
      cancelAnimation(t);
      t.value = rest;
      return;
    }
    t.value = 0;
    t.value = withRepeat(withTiming(1, { duration, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(t);
  }, [duration, rest, running, t]);
  return t;
}

/* ---------- tab ---------- */

function TabStroke({ width, color, index, count, length, rtl }: Shared & { index: number; count: number; length: number; rtl: boolean }) {
  const reduceMotion = useReduceMotion();
  const cell = width / Math.max(1, count);
  const slot = rtl ? count - 1 - index : index;
  const target = cell * slot + (cell - length) / 2;
  const from = useSharedValue(target);
  const to = useSharedValue(target + length);
  const placed = useSharedValue(false);

  useEffect(() => {
    if (!placed.value || reduceMotion) {
      placed.value = true;
      from.value = target;
      to.value = target + length;
      return;
    }
    // The edge in the direction of travel leaves first, so the line stretches toward the next tab, then gathers.
    const forward = target > from.value;
    const lead = withSpring(forward ? target + length : target, { dampingRatio: 1, duration: motion.base });
    const follow = withDelay(70, withSpring(forward ? target : target + length, { dampingRatio: 1, duration: motion.slow }));
    if (forward) {
      to.value = lead;
      from.value = follow;
    } else {
      from.value = lead;
      to.value = follow;
    }
  }, [from, length, placed, reduceMotion, target, to]);

  const style = useAnimatedStyle(() => ({
    width: Math.max(strokeWidth, to.value - from.value),
    transform: [{ translateX: from.value }],
  }));
  return (
    <Animated.View
      style={[{ position: "absolute", left: 0, top: 0, height: strokeWidth, borderRadius: strokeWidth / 2, backgroundColor: color }, style]}
    />
  );
}

/* ---------- typing and waveform ---------- */

function TypingStroke({ width, height, color, active }: Shared) {
  const reduceMotion = useReduceMotion();
  const t = useLoop(1100, active && !reduceMotion, 0.18);
  const amp = Math.max(1, height / 2 - PAD);
  const animatedProps = useAnimatedProps(() => {
    const n = 24;
    let d = "";
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const x = PAD + u * (width - PAD * 2);
      // The ends stay put; the ripple travels through the middle.
      const y = height / 2 + Math.sin(u * TAU * 1.5 - t.value * TAU) * amp * Math.sin(Math.PI * u);
      d += `${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)} `;
    }
    return { d };
  });
  return (
    <Svg width={width} height={height}>
      <AnimatedPath animatedProps={animatedProps} stroke={color} {...line} />
    </Svg>
  );
}

function WaveformStroke({ width, height, color, active, level }: Shared & { level?: number }) {
  const reduceMotion = useReduceMotion();
  const running = active && !reduceMotion;
  const t = useLoop(2400, running, 0.3);
  const breath = useLoop(3700, running && level === undefined, 0.2);
  const loud = useSharedValue(level ?? 0.6);
  useEffect(() => {
    if (level !== undefined) loud.value = withSpring(Math.min(1, Math.max(0, level)), { dampingRatio: 1, duration: motion.base });
  }, [level, loud]);
  const max = Math.max(1, height / 2 - PAD);
  const selfDriven = level === undefined;
  const animatedProps = useAnimatedProps(() => {
    const n = 56;
    const p = t.value * TAU;
    const volume = selfDriven ? 0.4 + 0.6 * Math.abs(Math.sin(breath.value * TAU)) : 0.12 + 0.88 * loud.value;
    let d = "";
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const x = PAD + u * (width - PAD * 2);
      // Whole multiples of the clock, so the loop has no seam.
      const voice = 0.55 * Math.sin(u * TAU * 3 - p * 2) + 0.3 * Math.sin(u * TAU * 5 + p * 3) + 0.15 * Math.sin(u * TAU * 8 - p * 5);
      const y = height / 2 + voice * max * volume * Math.sin(Math.PI * u);
      d += `${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)} `;
    }
    return { d };
  });
  return (
    <Svg width={width} height={height}>
      <AnimatedPath animatedProps={animatedProps} stroke={color} {...line} />
    </Svg>
  );
}

/* ---------- connecting, reconnecting, static ---------- */

type Point = { x: number; y: number };

function cubic(a: Point, b: Point, c: Point, d: Point, t: number): Point {
  const m = 1 - t;
  return {
    x: m * m * m * a.x + 3 * m * m * t * b.x + 3 * m * t * t * c.x + t * t * t * d.x,
    y: m * m * m * a.y + 3 * m * m * t * b.y + 3 * m * t * t * c.y + t * t * t * d.y,
  };
}

/** A path of cubic curves through `points` (start, then control, control, end for each curve) and its length. */
function curve(points: Point[]) {
  let d = `M${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  let length = 0;
  for (let i = 1; i + 2 < points.length; i += 3) {
    const [a, b, c, e] = [points[i - 1], points[i], points[i + 1], points[i + 2]];
    d += ` C${b.x.toFixed(2)} ${b.y.toFixed(2)} ${c.x.toFixed(2)} ${c.y.toFixed(2)} ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
    let last = a;
    for (let s = 1; s <= 24; s++) {
      const p = cubic(a, b, c, e, s / 24);
      length += Math.hypot(p.x - last.x, p.y - last.y);
      last = p;
    }
  }
  return { d, length };
}

// The static line on a 120 x 40 grid: a low start, two joined rises of different heights, and a lift at the end,
// the way letters join in Arabic script. The app icon and the launch image are drawn from the same points.
export const strokeShape: [number, number][] = [
  [4, 27],
  [14, 27],
  [17, 9],
  [29, 9],
  [41, 9],
  [42, 31],
  [55, 31],
  [68, 31],
  [70, 15],
  [82, 17],
  [95, 19],
  [100, 33],
  [116, 11],
];

function ConnectingStroke({ width, height, color, active }: Shared) {
  const reduceMotion = useReduceMotion();
  const { d, length } = useMemo(
    () =>
      curve([
        { x: PAD, y: height / 2 },
        { x: width * 0.3, y: PAD },
        { x: width * 0.7, y: height - PAD },
        { x: width - PAD, y: height / 2 },
      ]),
    [width, height],
  );
  const drawn = useSharedValue(reduceMotion || !active ? 1 : 0);
  const fade = useSharedValue(1);
  useEffect(() => {
    if (reduceMotion || !active) {
      cancelAnimation(drawn);
      cancelAnimation(fade);
      drawn.value = 1;
      fade.value = 1;
      return;
    }
    // Draws across, rests joined, lets go, and reaches again for as long as the call is ringing.
    drawn.value = 0;
    drawn.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 900, easing: Easing.inOut(Easing.cubic) }),
        withDelay(950, withTiming(0, { duration: 0 })),
      ),
      -1,
      false,
    );
    fade.value = 1;
    fade.value = withRepeat(
      withSequence(withDelay(1400, withTiming(0, { duration: motion.slow })), withDelay(200, withTiming(1, { duration: 0 }))),
      -1,
      false,
    );
    return () => {
      cancelAnimation(drawn);
      cancelAnimation(fade);
    };
  }, [active, drawn, fade, reduceMotion]);
  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - drawn.value), strokeOpacity: fade.value }));
  return (
    <Svg width={width} height={height}>
      <AnimatedPath d={d} animatedProps={animatedProps} strokeDasharray={[length, length]} stroke={color} {...line} />
    </Svg>
  );
}

function ReconnectingStroke({ width, height, color, active }: Shared) {
  const reduceMotion = useReduceMotion();
  const dash = 9;
  // Under Reduce Motion the line stays broken, which still reads as "not connected".
  const gap = useSharedValue(reduceMotion ? 8 : 0);
  const drift = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion || !active) {
      cancelAnimation(gap);
      cancelAnimation(drift);
      gap.value = active ? 8 : 0;
      return;
    }
    gap.value = 0;
    gap.value = withRepeat(
      withSequence(
        withDelay(500, withSpring(8, { dampingRatio: 1, duration: motion.slow })),
        withDelay(900, withSpring(0, { dampingRatio: 1, duration: motion.slow })),
      ),
      -1,
      false,
    );
    drift.value = 0;
    drift.value = withRepeat(withTiming(1, { duration: 1900, easing: Easing.linear }), -1, false);
    return () => {
      cancelAnimation(gap);
      cancelAnimation(drift);
    };
  }, [active, drift, gap, reduceMotion]);
  const animatedProps = useAnimatedProps(() => {
    const g = gap.value;
    return {
      strokeDasharray: (Platform.OS === "web" ? `${dash} ${g.toFixed(2)}` : [dash, g]) as never,
      // The pieces drift toward the far end while apart, as if looking for it.
      strokeDashoffset: -drift.value * (dash + 8) * (g > 0.5 ? 1 : 0),
    };
  });
  const d = `M${PAD} ${height / 2} L${width - PAD} ${height / 2}`;
  return (
    <Svg width={width} height={height}>
      <AnimatedPath d={d} animatedProps={animatedProps} stroke={color} {...line} />
    </Svg>
  );
}

function StaticStroke({ width, height, color, drawIn }: Shared & { drawIn: boolean }) {
  const reduceMotion = useReduceMotion();
  const { d, length } = useMemo(() => {
    // Fit the shape inside the box with the line's own thickness kept clear of the edges.
    const sx = (width - PAD * 2) / 112;
    const sy = (height - PAD * 2) / 24;
    return curve(strokeShape.map(([x, y]) => ({ x: PAD + (x - 4) * sx, y: PAD + (y - 9) * sy })));
  }, [width, height]);
  const animate = drawIn && !reduceMotion;
  const drawn = useSharedValue(animate ? 0 : 1);
  useEffect(() => {
    if (animate) drawn.value = withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) });
  }, [animate, drawn]);
  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - drawn.value) }));
  return (
    <Svg width={width} height={height}>
      <AnimatedPath d={d} animatedProps={animatedProps} strokeDasharray={[length, length]} stroke={color} {...line} />
    </Svg>
  );
}
