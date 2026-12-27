import AsyncStorage from "@react-native-async-storage/async-storage";
import { colorScheme } from "nativewind";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Platform } from "react-native";

import { type Language, type Strings, strings } from "./i18n";
import { applyDirection, directionNeedsReload, layoutIsRTL } from "./i18n/direction";

export type ThemePreference = "system" | "light" | "dark";

const THEME_KEY = "wasl.theme";
const LANGUAGE_KEY = "wasl.language";

type Preferences = {
  ready: boolean;
  theme: ThemePreference;
  setTheme: (theme: ThemePreference) => void;
  language: Language;
  /** Strings for the current language. */
  t: Strings;
  /** The direction the layout is drawn in right now. */
  isRTL: boolean;
  /** Switches at once when it can; otherwise asks first, through `pendingLanguage`. */
  requestLanguage: (language: Language) => void;
  /** A language waiting for the person to agree to a restart. */
  pendingLanguage: Language | null;
  confirmLanguage: () => void;
  cancelLanguage: () => void;
};

const PreferencesContext = createContext<Preferences | null>(null);

function deviceLanguage(): Language {
  // A phone's layout direction is fixed for this launch, so the first language matches it.
  if (Platform.OS !== "web") return layoutIsRTL("en") ? "ar" : "en";
  try {
    return Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase().startsWith("ar") ? "ar" : "en";
  } catch {
    return "en";
  }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [theme, setThemeState] = useState<ThemePreference>("system");
  const [language, setLanguage] = useState<Language>("en");
  const [pendingLanguage, setPendingLanguage] = useState<Language | null>(null);

  useEffect(() => {
    let alive = true;
    AsyncStorage.multiGet([THEME_KEY, LANGUAGE_KEY])
      .then((pairs) => {
        if (!alive) return;
        const saved = Object.fromEntries(pairs);
        const savedTheme = saved[THEME_KEY];
        if (savedTheme === "light" || savedTheme === "dark" || savedTheme === "system") {
          setThemeState(savedTheme);
          colorScheme.set(savedTheme);
        }
        const savedLanguage = saved[LANGUAGE_KEY];
        const first: Language = savedLanguage === "ar" || savedLanguage === "en" ? savedLanguage : deviceLanguage();
        setLanguage(first);
        // In the browser this sets the page direction; on a phone the direction is already set for this launch.
        if (!directionNeedsReload(first === "ar")) applyDirectionQuietly(first);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setReady(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  const setTheme = useCallback((next: ThemePreference) => {
    setThemeState(next);
    colorScheme.set(next);
    AsyncStorage.setItem(THEME_KEY, next).catch(() => {});
  }, []);

  const requestLanguage = useCallback(
    (next: Language) => {
      if (next === language) return;
      if (directionNeedsReload(next === "ar")) {
        setPendingLanguage(next);
        return;
      }
      setLanguage(next);
      AsyncStorage.setItem(LANGUAGE_KEY, next).catch(() => {});
      applyDirectionQuietly(next);
    },
    [language],
  );

  const confirmLanguage = useCallback(() => {
    const next = pendingLanguage;
    if (!next) return;
    AsyncStorage.setItem(LANGUAGE_KEY, next)
      .catch(() => {})
      .then(() => applyDirection(next === "ar", next))
      .catch(() => setPendingLanguage(null));
  }, [pendingLanguage]);

  const cancelLanguage = useCallback(() => setPendingLanguage(null), []);

  const value = useMemo<Preferences>(
    () => ({
      ready,
      theme,
      setTheme,
      language,
      t: strings[language],
      isRTL: layoutIsRTL(language),
      requestLanguage,
      pendingLanguage,
      confirmLanguage,
      cancelLanguage,
    }),
    [ready, theme, setTheme, language, requestLanguage, pendingLanguage, confirmLanguage, cancelLanguage],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

// Only where no restart is needed: the browser, or a phone already laid out in this direction.
function applyDirectionQuietly(language: Language) {
  if (Platform.OS === "web") applyDirection(language === "ar", language).catch(() => {});
}

export function usePreferences(): Preferences {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error("usePreferences needs PreferencesProvider above it");
  return value;
}

/** Strings for the current language: `const t = useStrings()`. */
export function useStrings(): Strings {
  return usePreferences().t;
}
