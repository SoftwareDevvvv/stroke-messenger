import { View } from "react-native";

import { EmptyState } from "@/components/wasl";
import { TabPlaceholder } from "@/components/wasl/TabPlaceholder";
import { useStrings } from "@/lib/preferences";

// Placeholder until this screen is built.
export default function ContactsScreen() {
  const t = useStrings();
  return (
    <TabPlaceholder title={t.tabs.contacts}>
      <View className="flex-1 justify-center pb-hero">
        <EmptyState title={t.placeholder.contactsTitle} body={t.placeholder.contactsBody} />
      </View>
    </TabPlaceholder>
  );
}
