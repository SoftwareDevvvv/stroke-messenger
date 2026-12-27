import type { BottomTabBarProps } from "expo-router/js-tabs";
import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { tick } from "@/lib/haptics";
import { cn } from "@/lib/utils";

import { Icon, type IconName } from "./Icon";
import { Stroke } from "./Stroke";
import { Text } from "./Text";
import { toast } from "./Toast";
import { UnreadBadge } from "./UnreadBadge";

const BAR_HEIGHT = 60;

const glyphs: Record<string, IconName> = { index: "chats", calls: "calls", contacts: "contacts", settings: "settings" };

/** The bottom bar: four places, the selected one filled, and the Stroke under it gliding to the next. */
export function TabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const [width, setWidth] = useState(0);

  useEffect(() => {
    toast.setLift(BAR_HEIGHT);
    return () => toast.setLift(0);
  }, []);

  return (
    <View
      className="border-t-hairline border-border bg-background"
      style={{ paddingBottom: insets.bottom }}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      <View accessibilityRole="tablist" className="flex-row" style={{ minHeight: BAR_HEIGHT - 8 }}>
        {state.routes.map((route, i) => {
          const { options } = descriptors[route.key];
          const focused = state.index === i;
          const label = options.title ?? route.name;
          const badge = typeof options.tabBarBadge === "number" ? options.tabBarBadge : 0;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected: focused }}
              onPress={() => {
                const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
                if (focused || event.defaultPrevented) return;
                tick();
                navigateToTab(route.key);
              }}
              className="min-h-[52px] flex-1 items-center justify-center gap-0.5 pt-2 active:opacity-60"
            >
              <View>
                <Icon name={glyphs[route.name] ?? "chats"} size={24} filled={focused} tone={focused ? "primary" : "mutedForeground"} />
                {badge > 0 ? (
                  <View className="absolute -top-1.5 start-4">
                    <UnreadBadge count={badge} />
                  </View>
                ) : null}
              </View>
              <Text
                variant="meta"
                weight={focused ? "semibold" : "regular"}
                align="center"
                numberOfLines={1}
                className={cn(focused ? "text-primary" : "text-muted-foreground")}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={{ height: 8 }}>
        {width > 0 ? <Stroke variant="tab" width={width} index={state.index} count={state.routes.length} length={28} /> : null}
      </View>
    </View>
  );
}
