import type { ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "./Text";

/** A tab's frame until its real screen is built: the title at the top, and room for what comes next. */
export function TabPlaceholder({ title, children }: { title: string; children?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 32, flexGrow: 1 }}
    >
      <View className="px-margin pb-item">
        <Text variant="display" accessibilityRole="header">
          {title}
        </Text>
      </View>
      {children}
    </ScrollView>
  );
}
