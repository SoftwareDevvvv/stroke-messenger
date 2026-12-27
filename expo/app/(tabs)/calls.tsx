import { View } from "react-native";

import { EmptyState } from "@/components/wasl";
import { TabPlaceholder } from "@/components/wasl/TabPlaceholder";
import { useStrings } from "@/lib/preferences";

// Placeholder until this screen is built.
export default function CallsScreen() {
  const t = useStrings();
  return (
    <TabPlaceholder title={t.tabs.calls}>
      <View className="flex-1 justify-center pb-hero">
        <EmptyState title={t.placeholder.callsTitle} body={t.placeholder.callsBody} />
      </View>
    </TabPlaceholder>
  );
}
