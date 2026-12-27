import { Tabs } from "expo-router/js-tabs";

import { TabBar } from "@/components/wasl";
import { useStrings } from "@/lib/preferences";
import { useThemeColors } from "@/lib/theme";

// One bar on iPhone, Android and the web preview: the Stroke under the active tab is drawn by the app itself.
export default function TabsLayout() {
  const t = useStrings();
  const c = useThemeColors();
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: c.background } }}
    >
      <Tabs.Screen name="index" options={{ title: t.tabs.chats }} />
      <Tabs.Screen name="calls" options={{ title: t.tabs.calls }} />
      <Tabs.Screen name="contacts" options={{ title: t.tabs.contacts }} />
      <Tabs.Screen name="settings" options={{ title: t.tabs.settings }} />
    </Tabs>
  );
}
