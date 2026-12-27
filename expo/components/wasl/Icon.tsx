import { ArrowClockwiseIcon } from "phosphor-react-native/src/icons/ArrowClockwise";
import { BellIcon } from "phosphor-react-native/src/icons/Bell";
import { CaretRightIcon } from "phosphor-react-native/src/icons/CaretRight";
import { ChatCircleIcon } from "phosphor-react-native/src/icons/ChatCircle";
import { CheckIcon } from "phosphor-react-native/src/icons/Check";
import { CheckCircleIcon } from "phosphor-react-native/src/icons/CheckCircle";
import { EyeIcon } from "phosphor-react-native/src/icons/Eye";
import { EyeSlashIcon } from "phosphor-react-native/src/icons/EyeSlash";
import { GearSixIcon } from "phosphor-react-native/src/icons/GearSix";
import { InfoIcon } from "phosphor-react-native/src/icons/Info";
import { LockIcon } from "phosphor-react-native/src/icons/Lock";
import { MagnifyingGlassIcon } from "phosphor-react-native/src/icons/MagnifyingGlass";
import { PaletteIcon } from "phosphor-react-native/src/icons/Palette";
import { PhoneIcon } from "phosphor-react-native/src/icons/Phone";
import { TrashIcon } from "phosphor-react-native/src/icons/Trash";
import { UsersThreeIcon } from "phosphor-react-native/src/icons/UsersThree";
import { WarningCircleIcon } from "phosphor-react-native/src/icons/WarningCircle";
import { WifiSlashIcon } from "phosphor-react-native/src/icons/WifiSlash";
import { XIcon } from "phosphor-react-native/src/icons/X";
import { XCircleIcon } from "phosphor-react-native/src/icons/XCircle";
import { View } from "react-native";

import { usePreferences } from "@/lib/preferences";
import { type ThemeColors, useThemeColors } from "@/lib/theme";

// Phosphor, one icon per file so only the ones used ship with the app.
const icons = {
  chats: ChatCircleIcon,
  calls: PhoneIcon,
  contacts: UsersThreeIcon,
  settings: GearSixIcon,
  search: MagnifyingGlassIcon,
  close: XIcon,
  clear: XCircleIcon,
  eye: EyeIcon,
  eyeOff: EyeSlashIcon,
  forward: CaretRightIcon,
  warning: WarningCircleIcon,
  offline: WifiSlashIcon,
  retry: ArrowClockwiseIcon,
  check: CheckIcon,
  success: CheckCircleIcon,
  info: InfoIcon,
  palette: PaletteIcon,
  trash: TrashIcon,
  bell: BellIcon,
  lock: LockIcon,
} as const;

export type IconName = keyof typeof icons;

// Only arrows that point along the reading direction mirror in Arabic; phone, camera, clock, checks and media never do.
const mirrored: Partial<Record<IconName, true>> = { forward: true };

export interface IconProps {
  name: IconName;
  size?: number;
  /** Filled only for the selected tab and active toggles. */
  filled?: boolean;
  /** A colour token from the theme. */
  tone?: keyof ThemeColors;
  /** A fixed colour, for the always-dark call screens. */
  color?: string;
}

export function Icon({ name, size = 24, filled = false, tone = "foreground", color }: IconProps) {
  const c = useThemeColors();
  const { isRTL } = usePreferences();
  const Glyph = icons[name];
  const glyph = <Glyph size={size} weight={filled ? "fill" : "regular"} color={color ?? c[tone]} />;
  if (mirrored[name] && isRTL) return <View style={{ transform: [{ scaleX: -1 }] }}>{glyph}</View>;
  return glyph;
}
