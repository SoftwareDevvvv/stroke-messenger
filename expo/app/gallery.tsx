import { type ReactNode, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  Avatar,
  BottomSheet,
  Button,
  type ButtonVariant,
  Dialog,
  EmptyState,
  ErrorState,
  Icon,
  ListRow,
  OfflineBanner,
  PasswordField,
  SearchField,
  SegmentedControl,
  Skeleton,
  SkeletonRow,
  Stroke,
  SwitchRow,
  Text,
  TextField,
  toast,
  UnreadBadge,
} from "@/components/wasl";
import { type Language, isolate } from "@/lib/i18n";
import { keyboardScrollProps, useReduceMotion } from "@/lib/motion";
import { type ThemePreference, usePreferences } from "@/lib/preferences";
import { motion, radius, space, type ThemeColors, typeScale, useThemeColors } from "@/lib/theme";
import { demoOnly, fakeRequest } from "@/mock/actions";
import { people, sampleLines } from "@/mock/people";

function Section({ title, children, flush = false }: { title: string; children: ReactNode; flush?: boolean }) {
  return (
    <View className="mt-group">
      <Text variant="heading" accessibilityRole="header" className="mb-item px-margin">
        {title}
      </Text>
      <View className={flush ? undefined : "px-margin"}>{children}</View>
    </View>
  );
}

function Label({ children }: { children: string }) {
  return (
    <Text variant="meta" className="text-muted-foreground">
      {children}
    </Text>
  );
}

const swatches: { token: string; fill: keyof ThemeColors; ink: keyof ThemeColors }[] = [
  { token: "background", fill: "background", ink: "foreground" },
  { token: "surface", fill: "card", ink: "foreground" },
  { token: "text", fill: "foreground", ink: "background" },
  { token: "textSecondary", fill: "mutedForeground", ink: "background" },
  { token: "primary", fill: "primary", ink: "primaryForeground" },
  { token: "bubbleOut", fill: "bubbleOut", ink: "bubbleOutForeground" },
  { token: "bubbleIn", fill: "bubbleIn", ink: "foreground" },
  { token: "attention", fill: "attention", ink: "attentionForeground" },
  { token: "success", fill: "success", ink: "background" },
  { token: "danger", fill: "destructive", ink: "destructiveForeground" },
  { token: "border", fill: "border", ink: "foreground" },
];

const variants: ButtonVariant[] = ["primary", "secondary", "quiet", "destructive"];
const radii: [string, number][] = [
  ["tag", radius.tag],
  ["control", radius.control],
  ["bubble", radius.bubble],
  ["sheet", radius.sheet],
];
const spacing = Object.entries(space) as [string, number][];

export default function GalleryScreen() {
  const { t, theme, setTheme, language, requestLanguage, isRTL } = usePreferences();
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();

  const [tab, setTab] = useState(0);
  const [buttonVariant, setButtonVariant] = useState<ButtonVariant>("primary");
  const [busy, setBusy] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [query, setQuery] = useState("");
  const [sheet, setSheet] = useState(false);
  const [mute, setMute] = useState<string | null>(null);
  const [dialog, setDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [receipts, setReceipts] = useState(true);
  const [lastSeen, setLastSeen] = useState(false);
  const [backup, setBackup] = useState(false);
  const [backupBusy, setBackupBusy] = useState(false);
  const [filter, setFilter] = useState<"all" | "missed" | "unread">("all");
  const [retrying, setRetrying] = useState(false);
  const [offline, setOffline] = useState(true);
  const [unread, setUnread] = useState(3);

  // Motion sample: a dot that crosses its track on the app's spring.
  const [trackWidth, setTrackWidth] = useState(0);
  const [far, setFar] = useState(false);
  const dot = useSharedValue(0);
  const dotStyle = useAnimatedStyle(() => ({ transform: [{ translateX: dot.value }] }));
  const play = () => {
    const next = !far;
    setFar(next);
    const travel = Math.max(0, trackWidth - 20) * (next ? 1 : 0) * (isRTL ? -1 : 1);
    dot.value = reduceMotion ? travel : withSpring(travel, motion.spring);
  };

  const variantLabel: Record<ButtonVariant, string> = {
    primary: t.gallery.primary,
    secondary: t.gallery.secondary,
    quiet: t.gallery.quiet,
    destructive: t.gallery.destructive,
  };
  const strokeNames = [t.tabs.chats, t.tabs.calls, t.tabs.contacts, t.tabs.settings];
  const muteOptions = [t.gallery.sheetHour, t.gallery.sheetDay, t.gallery.sheetAlways];

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingBottom: insets.bottom + 96 }}
        {...keyboardScrollProps}
      >
        {/* Appearance */}
        <View className="gap-inset px-margin pt-inset">
          <View className="gap-2">
            <Label>{t.gallery.theme}</Label>
            <SegmentedControl<ThemePreference>
              accessibilityLabel={t.gallery.theme}
              value={theme}
              onChange={setTheme}
              options={[
                { label: t.theme.system, value: "system" },
                { label: t.theme.light, value: "light" },
                { label: t.theme.dark, value: "dark" },
              ]}
            />
          </View>
          <View className="gap-2">
            <Label>{t.gallery.language}</Label>
            <SegmentedControl<Language>
              accessibilityLabel={t.gallery.language}
              value={language}
              onChange={requestLanguage}
              options={[
                { label: t.language.en, value: "en" },
                { label: t.language.ar, value: "ar" },
              ]}
            />
          </View>
        </View>

        <Section title={t.gallery.stroke}>
          <View className="gap-group">
            <View className="gap-item">
              <Label>{t.gallery.strokeTab}</Label>
              <View>
                <View className="flex-row">
                  {strokeNames.map((name, i) => (
                    <Pressable
                      key={name}
                      accessibilityRole="tab"
                      accessibilityState={{ selected: tab === i }}
                      onPress={() => setTab(i)}
                      className="min-h-[48px] flex-1 items-center justify-center active:opacity-60"
                    >
                      <Text
                        variant="meta"
                        weight={tab === i ? "semibold" : "regular"}
                        align="center"
                        numberOfLines={1}
                        className={tab === i ? "text-primary" : "text-muted-foreground"}
                      >
                        {name}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                <View onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}>
                  {trackWidth > 0 ? <Stroke variant="tab" width={trackWidth} index={tab} count={4} /> : <View style={{ height: 3 }} />}
                </View>
              </View>
            </View>
            <View className="flex-row items-center gap-item">
              <View className="flex-1 gap-item">
                <Label>{t.gallery.strokeTyping}</Label>
                <View className="min-h-[40px] justify-center">
                  <Stroke variant="typing" accessibilityLabel={t.gallery.strokeTyping} />
                </View>
              </View>
              <View className="flex-1 gap-item">
                <Label>{t.gallery.strokeReconnecting}</Label>
                <View className="min-h-[40px] justify-center">
                  <Stroke variant="reconnecting" width={120} accessibilityLabel={t.gallery.strokeReconnecting} />
                </View>
              </View>
            </View>
            <View className="gap-item">
              <Label>{t.gallery.strokeConnecting}</Label>
              <View className="flex-row items-center justify-center gap-2">
                <Avatar name={people[0].name} size={64} />
                <Stroke variant="connecting" width={120} accessibilityLabel={t.gallery.strokeConnecting} />
                <Avatar name={people[1].name} size={64} />
              </View>
            </View>
            <View className="gap-item">
              <Label>{t.gallery.strokeWaveform}</Label>
              {trackWidth > 0 ? <Stroke variant="waveform" width={trackWidth} accessibilityLabel={t.gallery.strokeWaveform} /> : null}
            </View>
            <View className="gap-item">
              <Label>{t.gallery.strokeStatic}</Label>
              <Stroke variant="static" width={144} height={48} />
            </View>
          </View>
        </Section>

        <Section title={t.gallery.colors}>
          <View className="flex-row flex-wrap gap-2">
            {swatches.map((s) => (
              <View
                key={s.token}
                className="min-h-[64px] justify-end rounded-control border-hairline border-border p-2"
                style={{ backgroundColor: c[s.fill], width: "31.5%" }}
              >
                <Text variant="meta" weight="medium" style={{ color: c[s.ink] }}>
                  {isolate(s.token)}
                </Text>
                <Text variant="meta" style={{ color: c[s.ink] }}>
                  {isolate(String(c[s.fill]).toUpperCase())}
                </Text>
              </View>
            ))}
          </View>
        </Section>

        <Section title={t.gallery.type}>
          <View className="gap-item">
            {(Object.keys(typeScale) as (keyof typeof typeScale)[]).map((variant) => (
              <View key={variant} className="gap-0.5">
                <Label>{`${isolate(variant)} ${isolate(typeScale[variant])}`}</Label>
                <Text variant={variant}>{t.gallery.typeSample}</Text>
              </View>
            ))}
            <View className="mt-2 gap-1">
              <Text weight="regular">{`${isolate(400)}  ${sampleLines.short}`}</Text>
              <Text weight="medium">{`${isolate(500)}  ${sampleLines.short}`}</Text>
              <Text weight="semibold">{`${isolate(600)}  ${sampleLines.short}`}</Text>
            </View>
            <Text variant="secondary" className="text-muted-foreground">
              {sampleLines.mixed}
            </Text>
          </View>
        </Section>

        <Section title={t.gallery.shape}>
          <View className="gap-inset">
            <Label>{t.gallery.radius}</Label>
            <View className="flex-row gap-2">
              {radii.map(([name, value]) => (
                <View key={name} className="flex-1 items-center gap-2">
                  <View className="h-14 w-full border border-primary bg-secondary" style={{ borderRadius: value }} />
                  <Label>{`${isolate(name)} ${isolate(value)}`}</Label>
                </View>
              ))}
            </View>
            <Label>{t.gallery.spacing}</Label>
            <View className="gap-2">
              {spacing.map(([name, value]) => (
                <View key={name} className="flex-row items-center gap-item">
                  <View className="w-[72px]">
                    <Label>{`${isolate(name)} ${isolate(value)}`}</Label>
                  </View>
                  <View className="h-2 rounded-tag bg-primary" style={{ width: value }} />
                </View>
              ))}
            </View>
          </View>
        </Section>

        <Section title={t.gallery.motion}>
          <View className="gap-item">
            <Label>{`${isolate(`${motion.fast} / ${motion.base} / ${motion.slow} ms`)}`}</Label>
            <View className="h-5 justify-center">
              <View className="h-hairline bg-border" />
              <Animated.View
                style={[
                  { position: "absolute", start: 0, width: 20, height: 20, borderRadius: 10, backgroundColor: c.primary },
                  dotStyle,
                ]}
              />
            </View>
            <Button label={t.gallery.motionPlay} variant="secondary" compact onPress={play} />
          </View>
        </Section>

        <Section title={t.gallery.buttons}>
          <View className="gap-inset">
            <SegmentedControl<ButtonVariant>
              accessibilityLabel={t.gallery.buttons}
              value={buttonVariant}
              onChange={setButtonVariant}
              options={variants.map((v) => ({ label: variantLabel[v], value: v }))}
            />
            <View className="gap-2">
              <Label>{t.gallery.stateDefault}</Label>
              <Button
                label={variantLabel[buttonVariant]}
                variant={buttonVariant}
                icon={buttonVariant === "destructive" ? "trash" : undefined}
                loading={busy}
                onPress={() => {
                  setBusy(true);
                  fakeRequest(1200).then(() => {
                    setBusy(false);
                    demoOnly(t.common.demoOnly);
                  });
                }}
              />
            </View>
            <View className="gap-2">
              <Label>{t.gallery.statePressed}</Label>
              <Button label={variantLabel[buttonVariant]} variant={buttonVariant} previewPressed onPress={() => demoOnly(t.common.demoOnly)} />
            </View>
            <View className="gap-2">
              <Label>{t.gallery.stateDisabled}</Label>
              <Button label={variantLabel[buttonVariant]} variant={buttonVariant} disabled />
            </View>
            <View className="gap-2">
              <Label>{t.gallery.stateLoading}</Label>
              <Button label={variantLabel[buttonVariant]} variant={buttonVariant} loading />
            </View>
            <View className="gap-2">
              <Label>{t.gallery.stateError}</Label>
              <Button label={t.common.retry} variant={buttonVariant} icon="retry" onPress={() => toast.show({ message: t.gallery.toastFailed, kind: "error" })} />
              <View className="flex-row items-center gap-2">
                <Icon name="warning" size={16} tone="destructive" />
                <Text variant="secondary" className="flex-1 text-destructive">
                  {t.gallery.toastFailed}
                </Text>
              </View>
            </View>
          </View>
        </Section>

        <Section title={t.gallery.fields}>
          <View className="gap-inset">
            <TextField
              label={t.gallery.username}
              placeholder={t.gallery.usernamePlaceholder}
              helper={t.gallery.usernameHelper}
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="username"
            />
            <TextField label={`${t.gallery.username} · ${t.gallery.stateError}`} value="noura" error={t.gallery.usernameError} onChangeText={() => {}} />
            <TextField label={`${t.gallery.username} · ${t.gallery.stateLoading}`} value="noura.alharbi" loading onChangeText={() => {}} />
            <TextField label={`${t.gallery.username} · ${t.gallery.stateDisabled}`} value="noura.alharbi" disabled />
            <PasswordField
              label={t.gallery.password}
              placeholder={t.gallery.passwordPlaceholder}
              value={password}
              onChangeText={setPassword}
              error={password.length > 0 && password.length < 8 ? t.gallery.passwordError : undefined}
            />
            <SearchField placeholder={t.gallery.searchPlaceholder} value={query} onChangeText={setQuery} />
            <SearchField placeholder={t.gallery.searchPlaceholder} value="" disabled />
          </View>
        </Section>

        <Section title={t.gallery.avatars}>
          <View className="gap-inset">
            <View className="flex-row items-end gap-item">
              <Avatar name={people[0].name} size={96} online />
              <Avatar name={people[1].name} size={64} online />
              <Avatar name={people[2].name} size={48} online />
              <Avatar name={people[3].name} size={40} />
              <Avatar name={people[4].name} size={32} />
            </View>
            <View className="flex-row gap-item">
              {people.map((p) => (
                <Avatar key={p.id} name={p.name} size={48} online={p.online} />
              ))}
            </View>
          </View>
        </Section>

        <Section title={t.gallery.badges}>
          <View className="flex-row items-center gap-inset">
            <UnreadBadge count={1} />
            <UnreadBadge count={unread} />
            <UnreadBadge count={48} />
            <UnreadBadge count={120} />
            <Button label={`+${isolate(1)}`} variant="quiet" compact onPress={() => setUnread((n) => (n >= 12 ? 1 : n + 1))} />
          </View>
        </Section>

        <Section title={t.gallery.rows} flush>
          <ListRow
            title={people[0].name}
            subtitle={sampleLines.long}
            meta="9:41"
            leading={<Avatar name={people[0].name} online />}
            trailing={<UnreadBadge count={unread} />}
            onPress={() => demoOnly(t.common.demoOnly)}
          />
          <ListRow
            title={people[1].name}
            subtitle={sampleLines.mixed}
            meta="8:30"
            leading={<Avatar name={people[1].name} />}
            previewPressed
            onPress={() => demoOnly(t.common.demoOnly)}
          />
          <ListRow
            title={people[3].name}
            subtitle={sampleLines.short}
            leading={<Avatar name={people[3].name} />}
            loading
            onPress={() => {}}
          />
          <ListRow
            title={people[5].name}
            error={t.gallery.rowFailed}
            leading={<Avatar name={people[5].name} />}
            onPress={() => toast.show({ message: t.gallery.toastFailed, kind: "error" })}
          />
          <ListRow
            title={people[4].name}
            subtitle={t.gallery.rowDisabled}
            leading={<Avatar name={people[4].name} />}
            disabled
            onPress={() => {}}
          />
          <ListRow title={t.gallery.username} subtitle={isolate(`@${people[2].username}`)} chevron divider={false} onPress={() => demoOnly(t.common.demoOnly)} />
        </Section>

        <Section title={t.gallery.switches} flush>
          <SwitchRow label={t.gallery.readReceipts} detail={t.gallery.readReceiptsDetail} value={receipts} onChange={setReceipts} />
          <SwitchRow label={t.gallery.lastSeen} value={lastSeen} onChange={setLastSeen} />
          <SwitchRow
            label={t.gallery.syncing}
            value={backup}
            loading={backupBusy}
            onChange={(next) => {
              setBackupBusy(true);
              fakeRequest(1000).then(() => {
                setBackupBusy(false);
                setBackup(next);
              });
            }}
          />
          <SwitchRow label={`${t.gallery.syncing} · ${t.gallery.stateError}`} value={false} error={t.gallery.toastFailed} onChange={() => toast.show({ message: t.gallery.toastFailed, kind: "error" })} />
          <SwitchRow label={t.gallery.locked} detail={t.gallery.lockedDetail} value disabled onChange={() => {}} divider={false} />
        </Section>

        <Section title={t.gallery.segmented}>
          <View className="gap-item">
            <SegmentedControl
              accessibilityLabel={t.gallery.segmented}
              value={filter}
              onChange={setFilter}
              options={[
                { label: t.gallery.all, value: "all" },
                { label: t.gallery.missed, value: "missed" },
                { label: t.gallery.unreadOnly, value: "unread" },
              ]}
            />
            <SegmentedControl
              disabled
              value="all"
              onChange={() => {}}
              options={[
                { label: t.gallery.all, value: "all" },
                { label: t.gallery.missed, value: "missed" },
              ]}
            />
          </View>
        </Section>

        <Section title={t.gallery.overlays}>
          <View className="gap-2">
            <Button label={t.gallery.openSheet} variant="secondary" onPress={() => setSheet(true)} />
            <Button label={t.gallery.openDialog} variant="secondary" onPress={() => setDialog(true)} />
            <Button label={t.gallery.showToast} variant="secondary" onPress={() => toast.show({ message: t.gallery.toastSaved, kind: "success" })} />
            <Button label={t.gallery.showErrorToast} variant="secondary" onPress={() => toast.show({ message: t.gallery.toastFailed, kind: "error" })} />
          </View>
        </Section>

        <Section title={t.gallery.offline} flush>
          <OfflineBanner visible={offline} />
          <SwitchRow label={t.offline.title} value={offline} onChange={setOffline} divider={false} />
        </Section>

        <Section title={t.gallery.skeleton} flush>
          <SkeletonRow />
          <SkeletonRow />
          <View className="gap-2 px-margin pt-2">
            <Skeleton width="60%" height={18} />
            <Skeleton height={12} />
          </View>
        </Section>

        <Section title={t.gallery.empty} flush>
          <EmptyState
            title={t.placeholder.chatsTitle}
            body={t.placeholder.chatsBody}
            actionLabel={t.gallery.emptyAction}
            onAction={() => demoOnly(t.common.demoOnly)}
          />
        </Section>

        <Section title={t.gallery.errorState} flush>
          <ErrorState
            retrying={retrying}
            onRetry={() => {
              setRetrying(true);
              fakeRequest(1200).then(() => {
                setRetrying(false);
                toast.show({ message: t.gallery.toastFailed, kind: "error" });
              });
            }}
          />
        </Section>
      </ScrollView>

      <BottomSheet visible={sheet} onClose={() => setSheet(false)} title={t.gallery.sheetTitle} description={t.gallery.sheetBody}>
        {muteOptions.map((option, i) => (
          <ListRow
            key={option}
            title={option}
            divider={i < muteOptions.length - 1}
            trailing={mute === option ? <Icon name="check" size={20} tone="primary" /> : undefined}
            onPress={() => {
              setMute(option);
              setSheet(false);
              toast.show({
                message: t.gallery.toastSaved,
                kind: "success",
                action: {
                  label: t.gallery.toastUndo,
                  onPress: () => {
                    setMute(null);
                    toast.show({ message: t.gallery.toastUndone });
                  },
                },
              });
            }}
          />
        ))}
      </BottomSheet>

      <Dialog
        visible={dialog}
        title={t.gallery.dialogTitle}
        body={t.gallery.dialogBody}
        confirmLabel={t.common.delete}
        destructive
        loading={deleting}
        onCancel={() => setDialog(false)}
        onConfirm={() => {
          setDeleting(true);
          fakeRequest(900).then(() => {
            setDeleting(false);
            setDialog(false);
            demoOnly(t.common.demoOnly);
          });
        }}
      />
    </KeyboardAvoidingView>
  );
}
