import React, { useState, useEffect, useRef } from 'react';
import {
  Modal, View, Text, TouchableOpacity,
  StyleSheet, ActivityIndicator, Platform, Alert, Animated,
} from 'react-native';
import { captureRef } from 'react-native-view-shot';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import Ionicons from '@expo/vector-icons/Ionicons';
import { BlurView } from 'expo-blur';
import { AggregatedWeather } from '../utils/aggregate';
import { Trust } from '../utils/trustLevel';
import { fetchForecast, ForecastResult } from '../services/forecast';
import { ShareCard } from './ShareCard';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { useSwipeToDismiss } from '../hooks/useSwipeToDismiss';

interface Props {
  visible: boolean;
  onClose: () => void;
  weather: AggregatedWeather;
  trust: Trust;
  city: string;
  lat: number;
  lon: number;
}

type Tab = 'today' | 'tomorrow' | 'week';

export function ShareBottomSheet({ visible, onClose, weather, trust, city, lat, lon }: Props) {
  const { t, lang } = useLanguage();
  const { theme, fs } = useTheme();
  const [tab, setTab] = useState<Tab>('today');
  const [forecast, setForecast] = useState<ForecastResult | null>(null);
  const [forecastLoading, setForecastLoading] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [saving, setSaving] = useState(false);
  const cardRef = useRef<View>(null);
  const { translateY, panHandlers, slideIn } = useSwipeToDismiss(onClose);

  useEffect(() => {
    if (visible && !forecast) {
      setForecastLoading(true);
      fetchForecast(lat, lon)
        .then(setForecast)
        .catch(() => {})
        .finally(() => setForecastLoading(false));
    }
  }, [visible]);

  async function captureCard(): Promise<string | null> {
    try {
      const uri = await captureRef(cardRef, { format: 'jpg', quality: 0.95 });
      return uri;
    } catch {
      return null;
    }
  }

  async function saveToGallery() {
    setSaving(true);
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          lang === 'uk' ? 'Немає доступу' : 'No access',
          lang === 'uk' ? 'Надайте дозвіл на збереження фото' : 'Allow photo library access',
        );
        return;
      }
      const uri = await captureCard();
      if (!uri) return;
      await MediaLibrary.saveToLibraryAsync(uri);
      Alert.alert(
        lang === 'uk' ? 'Збережено' : 'Saved',
        lang === 'uk' ? 'Фото збережено в галерею' : 'Image saved to gallery',
      );
    } finally {
      setSaving(false);
    }
  }

  async function shareAsImage() {
    setSharing(true);
    try {
      const uri = await captureCard();
      if (!uri) return;
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, { mimeType: 'image/jpeg', dialogTitle: city });
      }
    } finally {
      setSharing(false);
    }
  }

  const TABS: { key: Tab; label: string }[] = [
    { key: 'today', label: t('tabToday') },
    { key: 'tomorrow', label: t('tabTomorrow') },
    { key: 'week', label: t('tabWeek') },
  ];

  const busy = sharing || saving;
  const cardNotReady = forecastLoading && tab !== 'today';

  const sheetContent = (
    <>
      <View style={s.handleWrap} {...panHandlers}>
        <View style={s.handle} />
      </View>
      <View style={s.header}>
        <Text style={[s.title, { color: theme.text, fontSize: fs(18) }]}>{t('shareTitle')}</Text>
        <TouchableOpacity
          style={[s.closeBtn, { backgroundColor: theme.surface, borderColor: theme.surfaceBorder }]}
          onPress={onClose}
        >
          <Ionicons name="close-outline" size={22} color={theme.textSec} />
        </TouchableOpacity>
      </View>

      <View style={[s.tabs, { backgroundColor: theme.surface, borderColor: theme.surfaceBorder }]}>
        {TABS.map(tb => (
          <TouchableOpacity
            key={tb.key}
            style={[s.tabBtn, tab === tb.key && { backgroundColor: theme.primary }]}
            onPress={() => setTab(tb.key)}
          >
            <Text style={[s.tabText, { color: tab === tb.key ? '#fff' : theme.textMuted, fontSize: fs(14) }]}>
              {tb.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={s.preview}>
        {cardNotReady ? (
          <ActivityIndicator size="large" color={theme.primary} />
        ) : (
          <View ref={cardRef} collapsable={false}>
            <ShareCard city={city} weather={weather} trust={trust} tab={tab} forecast={forecast} />
          </View>
        )}
      </View>

      <View style={s.btnRow}>
        <TouchableOpacity
          style={[s.saveBtn, { borderColor: theme.primary }, (busy || cardNotReady) && s.btnDisabled]}
          onPress={saveToGallery}
          disabled={busy || cardNotReady}
        >
          {saving
            ? <ActivityIndicator size="small" color={theme.primary} />
            : <Ionicons name="download-outline" size={20} color={theme.primary} />
          }
          <Text style={[s.saveBtnText, { color: theme.primary, fontSize: fs(14) }]}>
            {lang === 'uk' ? 'Зберегти' : 'Save'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[s.shareBtn, { backgroundColor: theme.primary }, (busy || cardNotReady) && s.btnDisabled]}
          onPress={shareAsImage}
          disabled={busy || cardNotReady}
        >
          {sharing
            ? <ActivityIndicator size="small" color="#fff" />
            : <Ionicons name="share-outline" size={20} color="#fff" />
          }
          <Text style={[s.shareBtnText, { fontSize: fs(15) }]}>{t('shareBtn')}</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  return (
    <Modal visible={visible} animationType="none" transparent statusBarTranslucent onShow={slideIn}>
      <View style={s.overlay}>
        <Animated.View style={{ width: '100%', transform: [{ translateY }] }}>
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
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  sheet: {
    borderTopLeftRadius: 22, borderTopRightRadius: 22,
    borderWidth: 1, paddingBottom: 32, overflow: 'hidden',
  },
  handleWrap: { width: '100%', alignItems: 'center', paddingTop: 10, paddingBottom: 4 },
  handle: { width: 40, height: 4, backgroundColor: 'rgba(128,128,128,0.4)', borderRadius: 2 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 16,
  },
  title: { fontWeight: '700' },
  closeBtn: {
    borderRadius: 20, width: 32, height: 32,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1,
  },
  tabs: {
    flexDirection: 'row', marginHorizontal: 16, borderRadius: 12, padding: 4, borderWidth: 1,
  },
  tabBtn: { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center' },
  tabText: { fontWeight: '600' },
  preview: { alignItems: 'center', paddingVertical: 20, minHeight: 180 },
  btnRow: { flexDirection: 'row', gap: 10, marginHorizontal: 16 },
  saveBtn: {
    flex: 1, flexDirection: 'row', gap: 6,
    borderRadius: 14, paddingVertical: 14, paddingHorizontal: 12,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, backgroundColor: 'transparent',
  },
  saveBtnText: { fontWeight: '600' },
  shareBtn: {
    flex: 2, flexDirection: 'row', gap: 6,
    borderRadius: 14, paddingVertical: 14, paddingHorizontal: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  btnDisabled: { opacity: 0.5 },
  shareBtnText: { color: '#fff', fontWeight: '700' },
});
