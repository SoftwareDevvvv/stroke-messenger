import { View } from "react-native";

import { EmptyState } from "@/components/wasl";
import { TabPlaceholder } from "@/components/wasl/TabPlaceholder";
import { useStrings } from "@/lib/preferences";

// Placeholder until this screen is built.
export default function ChatsScreen() {
  const t = useStrings();
  return (
    <TabPlaceholder title={t.tabs.chats}>
      <View className="flex-1 justify-center pb-hero">
        <EmptyState title={t.placeholder.chatsTitle} body={t.placeholder.chatsBody} />
      </View>
    </TabPlaceholder>
  );
}
