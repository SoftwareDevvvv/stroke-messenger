// Gesture handler must load before navigation modules (Expo Router requirement).
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "../global.css";
import Constants from "expo-constants";
import { Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colorScheme } from "nativewind";
import { ReadexPro_400Regular } from "@expo-google-fonts/readex-pro/400Regular";
import { ReadexPro_500Medium } from "@expo-google-fonts/readex-pro/500Medium";
import { ReadexPro_600SemiBold } from "@expo-google-fonts/readex-pro/600SemiBold";
import { useFonts } from "expo-font";
import { useCallback, useLayoutEffect, useState } from "react";
import { Platform, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { LovablePreviewErrorReporter } from "../components/lovable-preview-error-reporter";
import { isEmbeddedWeb, LovablePreviewSafeArea } from "../components/lovable-preview-safe-area";
import { LovablePreviewTextSelection } from "../components/lovable-preview-text-selection";
import { LovableSimulatorGuard } from "../components/lovable-simulator-guard";
import { platformStackOptions } from "../components/native/stackOptions";
import { OSBridge } from "../components/os/OSBridge";
import { ExpandHost } from "../components/ui/ExpandCard";
import { ReduceMotionSync, useEntranceReady } from "../lib/motion";
import { BottomSheet, Button, LaunchScreen, ToastHost } from "../components/wasl";
import { fill } from "../lib/i18n";
import { PreferencesProvider, usePreferences } from "../lib/preferences";
import { fontFamily, navigationThemes, palette, useAppColorScheme } from "../lib/theme";

// Only Quick view has a document; the phone's type check has no DOM types.
declare const document: {
  documentElement: { classList: { toggle(token: string, force?: boolean): void } };
};

const userInterfaceStyle = Constants.expoConfig?.userInterfaceStyle ?? "light";

// A screen opened directly by a reload gets the home screen under it, so back works.
// Resolved from existing routes: an anchor naming a missing route throws on launch.
const homeRoutes =
  __DEV__ && isEmbeddedWeb
    ? require.context("./", true, /^\.\/(?:(?:\([^/]+\)\/)?index|\([^/]+\)\/_layout)\.[jt]sx?$/)
    : null;

/** Returns the route name of the app's home screen, or undefined when there is no single one. */
function findHomeRoute(routeFiles: string[]): string | undefined {
  const groups = routeFiles
    .filter((file) => /\/index\.[jt]sx?$/.test(file))
    .map((file) => /^\.\/(\([^/]+\))\//.exec(file)?.[1]);
  if (groups.includes(undefined)) return "index";
  if (groups.length !== 1) return undefined;
  // A group without its own _layout names its home route "(group)/index".
  const group = groups[0];
  // Expo Router splits an array group such as "(home,search)" into routes named per member.
  if (group?.includes(",")) return undefined;
  return routeFiles.some((file) => file.startsWith(`./${group}/_layout.`)) ? group : `${group}/index`;
}

export const unstable_settings = {
  get anchor() {
    return homeRoutes ? findHomeRoute(homeRoutes.keys()) : undefined;
  },
};

export default function RootLayout() {
  return (
    <PreferencesProvider>
      <App />
    </PreferencesProvider>
  );
}

/** Asks before the restart a change of layout direction needs on a phone. */
function DirectionSheet() {
  const { t, pendingLanguage, confirmLanguage, cancelLanguage } = usePreferences();
  // Keeps the wording while the sheet travels away.
  const [last, setLast] = useState(pendingLanguage);
  if (pendingLanguage && pendingLanguage !== last) setLast(pendingLanguage);
  const language = last ? t.language[last] : "";
  return (
    <BottomSheet
      visible={pendingLanguage !== null}
      onClose={cancelLanguage}
      title={t.direction.title}
      description={fill(t.direction.body, { language })}
    >
      <View className="gap-2 px-margin pt-2">
        <Button label={t.direction.confirm} onPress={confirmLanguage} />
        <Button label={t.common.cancel} variant="quiet" onPress={cancelLanguage} />
      </View>
    </BottomSheet>
  );
}

function App() {
  const scheme = useAppColorScheme();
  const entranceReady = useEntranceReady();
  const { ready, t } = usePreferences();
  const [fontsLoaded, fontError] = useFonts({ ReadexPro_400Regular, ReadexPro_500Medium, ReadexPro_600SemiBold });
  const [launched, setLaunched] = useState(false);
  const finishLaunch = useCallback(() => setLaunched(true), []);
  const fontsSettled = fontsLoaded || fontError !== null;
  const colors = palette[scheme];

  useLayoutEffect(() => {
    // Native applies app.json's userInterfaceStyle itself; on web nothing reads it, so seed NativeWind's store.
    if (Platform.OS !== "web") return;
    colorScheme.set(userInterfaceStyle === "automatic" ? "system" : userInterfaceStyle);
  }, []);

  useLayoutEffect(() => {
    // NativeWind's web store follows the OS while unpinned but only toggles <html>'s `dark` class from set().
    if (Platform.OS !== "web") return;
    document.documentElement.classList.toggle("dark", scheme === "dark");
  }, [scheme]);

  // A few milliseconds on Android and web, while storage answers which screens have had their entrance.
  if (!entranceReady) return null;

  return (
    // Native gesture components need this root, and Expo Router does not provide it.
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <LovablePreviewErrorReporter>
          <LovablePreviewSafeArea>
            <LovableSimulatorGuard>
              <ThemeProvider value={navigationThemes[scheme]}>
                <LovablePreviewTextSelection />
                <ReduceMotionSync />
                <OSBridge />
                <StatusBar style="auto" />
                {fontsSettled && ready ? (
                  <ExpandHost>
                    <Stack
                      screenOptions={{
                        headerShown: false,
                        ...platformStackOptions,
                        contentStyle: { backgroundColor: colors.background },
                      }}
                    >
                      <Stack.Screen name="(tabs)" />
                      <Stack.Screen
                        name="gallery"
                        options={{
                          headerShown: true,
                          title: t.settings.gallery,
                          headerBackButtonDisplayMode: "minimal",
                          headerShadowVisible: false,
                          headerTintColor: colors.primary,
                          headerTitleStyle: { fontFamily: fontFamily.semibold, color: colors.foreground },
                          headerStyle: { backgroundColor: colors.background },
                        }}
                      />
                    </Stack>
                  </ExpandHost>
                ) : null}
                <DirectionSheet />
                <ToastHost />
                {launched ? null : <LaunchScreen ready={fontsSettled && ready} fontsLoaded={fontsLoaded} onDone={finishLaunch} />}
              </ThemeProvider>
            </LovableSimulatorGuard>
          </LovablePreviewSafeArea>
        </LovablePreviewErrorReporter>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
