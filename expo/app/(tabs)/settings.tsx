import { router } from "expo-router";

import { Icon, ListRow } from "@/components/wasl";
import { TabPlaceholder } from "@/components/wasl/TabPlaceholder";
import { useStrings } from "@/lib/preferences";

// Placeholder until the settings screen is built: for now it only leads to the design gallery.
export default function SettingsScreen() {
  const t = useStrings();
  return (
    <TabPlaceholder title={t.tabs.settings}>
      <ListRow
        title={t.settings.gallery}
        subtitle={t.settings.galleryDetail}
        leading={<Icon name="palette" size={24} tone="primary" />}
        chevron
        divider={false}
        onPress={() => router.push("/gallery")}
      />
    </TabPlaceholder>
  );
}
