import { View } from "react-native";

import { fill, formatCount } from "@/lib/i18n";
import { useStrings } from "@/lib/preferences";

import { Text } from "./Text";

/** The saffron count, for unread and missed only. Shows nothing at zero. */
export function UnreadBadge({ count, max = 99 }: { count: number; max?: number }) {
  const t = useStrings();
  if (count <= 0) return null;
  return (
    <View
      accessible
      accessibilityLabel={fill(t.common.unread, { count })}
      className="min-h-[22px] min-w-[22px] items-center justify-center rounded-full bg-attention px-1.5"
    >
      <Text variant="meta" weight="semibold" align="center" className="text-attention-foreground">
        {formatCount(count, max)}
      </Text>
    </View>
  );
}
