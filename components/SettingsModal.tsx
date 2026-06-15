import React, { useState, useEffect, useRef } from 'react';
import {
  Modal, View, Text, TouchableOpacity, Switch,
  StyleSheet, ScrollView, Platform, TextInput, Animated, KeyboardAvoidingView,
} from 'react-native';
import { BlurView } from 'expo-blur';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { FontScale, ThemeMode } from '../utils/theme';
import {
  requestNotificationPermission,
  scheduleDailyNotification,
  cancelDailyNotification,
  registerBackgroundFetch,
  IS_EXPO_GO,
} from '../utils/notification';
import { Lang } from '../utils/i18n';
import { useSwipeToDismiss } from '../hooks/useSwipeToDismiss';

interface Props {
  visible: boolean;
  onClose: () => void;
}

export function SettingsModal({ visible, onClose }: Props) {
  const { lang, setLang, t } = useLanguage();
  const { themeMode, setThemeMode, fontScale, setFontScale, theme, fs, notificationsEnabled, setNotificationsEnabled, notifHour, notifMinute, setNotifTime } = useTheme();
  const [notifLoading, setNotifLoading] = useState(false);
  const [timeText, setTimeText] = useState(
    `${String(notifHour).padStart(2, '0')}:${String(notifMinute).padStart(2, '0')}`
  );
  const scrollRef = useRef<ScrollView>(null);
  const { translateY, panHandlers, slideIn } = useSwipeToDismiss(onClose);

  useEffect(() => {
    setTimeText(`${String(notifHour).padStart(2, '0')}:${String(notifMinute).padStart(2, '0')}`);
  }, [notifHour, notifMinute]);

  const THEMES: { key: Exclude<ThemeMode, 'auto'>; label: string }[] = [
    { key: 'light', label: t('themeLight') },
    { key: 'dark', label: t('themeDark') },
    { key: 'midnight', label: t('themeMidnight') },
    { key: 'ocean', label: t('themeOcean') },
    { key: 'sunset', label: t('themeSunset') },
    { key: 'forest', label: t('themeForest') },
    { key: 'auto', label: t('themeAuto') } as any,
  ];

  const FONTS: { key: FontScale; label: string }[] = [
    { key: 'small', label: t('fontSmall') },
    { key: 'normal', label: t('fontNormal') },
    { key: 'large', label: t('fontLarge') },
    { key: 'xlarge', label: t('fontXLarge') },
  ];

  const LANGS: { key: Lang; label: string }[] = [
    { key: 'uk', label: 'Укр' },
    { key: 'en', label: 'Eng' },
  ];

  async function toggleNotifications(val: boolean) {
    setNotifLoading(true);
    try {
      if (val) {
        const granted = await requestNotificationPermission();
        if (granted) {
          await scheduleDailyNotification(notifHour, notifMinute);
          await registerBackgroundFetch();
        }
        if (granted || IS_EXPO_GO) {
          await setNotificationsEnabled(true);
        }
      } else {
        await cancelDailyNotification();
        await setNotificationsEnabled(false);
      }
    } finally {
      setNotifLoading(false);
    }
  }

  async function changeNotifTime(h: number, m: number) {
    await setNotifTime(h, m);
    if (notificationsEnabled) {
      await scheduleDailyNotification(h, m);
    }
  }

  function handleTimeSubmit() {
    const match = timeText.trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!match) {
      setTimeText(`${String(notifHour).padStart(2, '0')}:${String(notifMinute).padStart(2, '0')}`);
      return;
    }
    const h = Math.min(23, Math.max(0, parseInt(match[1], 10)));
    const m = Math.min(59, Math.max(0, parseInt(match[2], 10)));
    changeNotifTime(h, m);
    setTimeText(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
  }

  const sheetContent = (
    <>
      <View style={s.handleWrap} {...panHandlers}>
        <View style={s.handle} />
      </View>
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 20, paddingBottom: 44 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[s.title, { color: theme.text, fontSize: fs(19) }]}>{t('settingsTitle')}</Text>

        <Text style={[s.sectionLabel, { color: theme.textMuted, fontSize: fs(11) }]}>
          {t('settingsLang').toUpperCase()}
        </Text>
        <View style={s.row}>
          {LANGS.map(({ key, label }) => (
            <TouchableOpacity
              key={key}
              onPress={() => setLang(key)}
              style={[s.chip, { backgroundColor: theme.surface, borderColor: lang === key ? theme.primary : theme.surfaceBorder, borderWidth: lang === key ? 2 : 1 }]}
            >
              <Text style={[s.chipText, { color: lang === key ? theme.primary : theme.textSec, fontSize: fs(14) }]}>
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[s.sectionLabel, { color: theme.textMuted, fontSize: fs(11), marginTop: 20 }]}>
          {t('settingsTheme').toUpperCase()}
        </Text>
        <View style={[s.row, { flexWrap: 'wrap' }]}>
          {THEMES.map(({ key, label }) => (
            <TouchableOpacity
              key={key}
              onPress={() => setThemeMode(key as ThemeMode)}
              style={[s.chip, { backgroundColor: theme.surface, borderColor: themeMode === key ? theme.primary : theme.surfaceBorder, borderWidth: themeMode === key ? 2 : 1 }]}
            >
              <Text style={[s.chipText, { color: themeMode === key ? theme.primary : theme.textSec, fontSize: fs(13) }]}>
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[s.sectionLabel, { color: theme.textMuted, fontSize: fs(11), marginTop: 20 }]}>
          {t('settingsFontSize').toUpperCase()}
        </Text>
        <View style={s.row}>
          {FONTS.map(({ key, label }) => (
            <TouchableOpacity
              key={key}
              onPress={() => setFontScale(key)}
              style={[s.chip, { backgroundColor: theme.surface, borderColor: fontScale === key ? theme.primary : theme.surfaceBorder, borderWidth: fontScale === key ? 2 : 1 }]}
            >
              <Text style={[s.chipText, { color: fontScale === key ? theme.primary : theme.textSec, fontSize: fs(13) }]}>
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={[s.divider, { backgroundColor: theme.surfaceBorder, marginTop: 20 }]} />

        <View style={s.notifRow}>
          <View style={{ flex: 1 }}>
            <Text style={[s.notifLabel, { color: theme.text, fontSize: fs(15) }]}>{t('settingsNotifications')}</Text>
            <Text style={[s.notifSub, { color: theme.textMuted, fontSize: fs(12) }]}>{t('settingsNotifDesc')}</Text>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={toggleNotifications}
            disabled={notifLoading}
            trackColor={{ true: theme.primary }}
            thumbColor={Platform.OS === 'android' ? (notificationsEnabled ? theme.primary : theme.textMuted) : undefined}
          />
        </View>

        {notificationsEnabled && (
          <>
            <Text style={[s.sectionLabel, { color: theme.textMuted, fontSize: fs(11), marginTop: 16 }]}>
              {t('settingsNotifTime').toUpperCase()}
            </Text>
            <View style={s.timeRow}>
              <TextInput
                style={[s.timeInput, {
                  color: theme.text,
                  backgroundColor: theme.surfaceAndroid,
                  borderColor: theme.surfaceBorder,
                  fontSize: fs(22),
                }]}
                value={timeText}
                onChangeText={setTimeText}
                onBlur={handleTimeSubmit}
                onSubmitEditing={handleTimeSubmit}
                onFocus={() => setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 150)}
                keyboardType="numbers-and-punctuation"
                placeholder="10:00"
                placeholderTextColor={theme.textMuted}
                maxLength={5}
                returnKeyType="done"
                textAlign="center"
              />
              <Text style={[s.timeHint, { color: theme.textMuted, fontSize: fs(12) }]}>
                {lang === 'uk' ? 'формат ГГ:ХХ (0–23 : 00–59)' : 'format HH:MM (0–23 : 00–59)'}
              </Text>
            </View>
          </>
        )}

        <TouchableOpacity
          style={[s.doneBtn, { backgroundColor: theme.primary, marginTop: 24 }]}
          onPress={onClose}
        >
          <Ionicons name="checkmark" size={fs(18)} color="#fff" />
          <Text style={[s.doneBtnText, { fontSize: fs(15) }]}>{t('settingsDone')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </>
  );

  return (
    <Modal visible={visible} animationType="none" transparent onRequestClose={onClose} onShow={slideIn}>
      <KeyboardAvoidingView
        style={s.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={onClose} />
        <Animated.View style={{ transform: [{ translateY }] }}>
          {Platform.OS === 'ios' ? (
            <BlurView intensity={theme.glassIntensity} tint={theme.glassTint} style={[s.sheet, { borderColor: theme.surfaceBorder }]}>
              {sheetContent}
            </BlurView>
          ) : (
            <View style={[s.sheet, { backgroundColor: theme.surfaceAndroid, borderColor: theme.surfaceBorder }]}>
              {sheetContent}
            </View>
          )}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    borderWidth: 1, maxHeight: '90%', overflow: 'hidden',
  },
  handleWrap: { width: '100%', alignItems: 'center', paddingTop: 10, paddingBottom: 6 },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(128,128,128,0.4)' },
  title: { fontWeight: '700', marginBottom: 20, textAlign: 'center' },
  sectionLabel: { fontWeight: '700', letterSpacing: 0.8, marginBottom: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  chipText: { fontWeight: '500' },
  divider: { height: 1, marginVertical: 4 },
  notifRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  notifLabel: { fontWeight: '600' },
  notifSub: { marginTop: 2 },
  doneBtn: { borderRadius: 14, paddingVertical: 14, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8 },
  doneBtnText: { color: '#fff', fontWeight: '700' },
  timeRow: { marginTop: 8, gap: 6, alignItems: 'center' },
  timeInput: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 12,
    fontWeight: '700',
    letterSpacing: 4,
    width: 130,
    textAlign: 'center',
  },
  timeHint: { marginTop: 4 },
});
