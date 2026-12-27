import { reloadAppAsync } from "expo";
import { I18nManager } from "react-native";

import type { Language } from "./index";

/** The layout direction this run of the app is laid out in. On a phone it only changes with a restart. */
export function layoutIsRTL(_language: Language): boolean {
  return I18nManager.isRTL;
}

/** True when switching to this direction needs the app to restart. */
export function directionNeedsReload(rtl: boolean): boolean {
  return I18nManager.isRTL !== rtl;
}

/** Sets the direction for the next launch and restarts the app. */
export async function applyDirection(rtl: boolean, _language: Language): Promise<void> {
  I18nManager.allowRTL(rtl);
  I18nManager.forceRTL(rtl);
  await reloadAppAsync();
}
