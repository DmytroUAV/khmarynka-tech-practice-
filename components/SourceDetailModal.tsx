import React, { useEffect } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, ScrollView, Platform, Animated, Dimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import Ionicons from '@expo/vector-icons/Ionicons';
import { WeatherData } from '../services/types';
import { translateDesc, wmoDesc } from '../utils/translateDesc';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { useSwipeToDismiss } from '../hooks/useSwipeToDismiss';

interface Props {
  visible: boolean;
  onClose: () => void;
  data: WeatherData | null;
  avgTemp: number;
}

function windDirLabel(deg: number, lang: 'uk' | 'en'): string {
  const uk = ['Пн', 'ПнСх', 'Сх', 'ПдСх', 'Пд', 'ПдЗх', 'Зх', 'ПнЗх'];
  const en = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const dirs = lang === 'en' ? en : uk;
  return dirs[Math.round(deg / 45) % 8];
}

interface Row { label: string; value: string }

export function SourceDetailModal({ visible, onClose, data, avgTemp }: Props) {
  const { t, lang } = useLanguage();
  const { theme, fs } = useTheme();
  const { translateY, panHandlers, slideIn } = useSwipeToDismiss(onClose);

  useEffect(() => {
    if (visible && data != null) {
      const id = setTimeout(() => slideIn(), 30);
      return () => clearTimeout(id);
    }
  }, [visible, data]);

  const deviation = data ? Math.abs(data.temp - avgTemp) : 0;

  const desc = data?.weatherCode != null
    ? wmoDesc(data.weatherCode, lang)
    : translateDesc(data?.description, lang);
  const descDisplay = desc || undefined;

  const rows: Row[] = data ? [
    { label: t('rowTemp'), value: `${data.temp.toFixed(1)}°C` },
    ...(data.feelsLike != null ? [{ label: t('rowFeelsLike'), value: `${data.feelsLike.toFixed(1)}°C` }] : []),
    { label: t('rowHumidity'), value: `${data.humidity.toFixed(0)}%` },
    { label: t('rowWind'), value: `${data.wind.toFixed(1)} м/с` },
    ...(data.windDir != null ? [{ label: t('rowWindDir'), value: `${data.windDir}° (${windDirLabel(data.windDir, lang)})` }] : []),
    ...(data.pressure != null ? [{ label: t('rowPressure'), value: `${data.pressure.toFixed(0)} гПа` }] : []),
    ...(data.uvIndex != null ? [{ label: t('rowUV'), value: String(data.uvIndex.toFixed(1)) }] : []),
    ...(data.visibility != null ? [{ label: t('rowVisibility'), value: `${data.visibility.toFixed(1)} км` }] : []),
    ...(descDisplay ? [{ label: t('rowDesc'), value: descDisplay }] : []),
    { label: t('rowDeviation'), value: `${deviation.toFixed(1)}°C` },
  ] : [];

  const sheetContent = (
    <>
      <View style={s.handleWrap} {...panHandlers}>
        <View style={s.handle} />
      </View>
      <View style={[s.header, { borderBottomColor: theme.surfaceBorder }]}>
        <View>
          <Text style={[s.sourceName, { color: theme.text, fontSize: fs(18) }]}>{data?.source ?? ''}</Text>
          <Text style={[s.sourceSub, { color: theme.textMuted, fontSize: fs(13) }]}>{t('detailedData')}</Text>
        </View>
        <TouchableOpacity
          style={[s.closeBtn, { backgroundColor: theme.surface, borderColor: theme.surfaceBorder }]}
          onPress={onClose}
        >
          <Ionicons name="close-outline" size={22} color={theme.textSec} />
        </TouchableOpacity>
      </View>
      <ScrollView showsVerticalScrollIndicator={false}>
        {rows.map((row, i) => (
          <View key={i} style={[s.row, i < rows.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.surfaceBorder }]}>
            <Text style={[s.rowLabel, { color: theme.textSec, fontSize: fs(14) }]}>{row.label}</Text>
            <Text style={[s.rowValue, { color: theme.text, fontSize: fs(14) }]}>{row.value}</Text>
          </View>
        ))}
      </ScrollView>
    </>
  );

  return (
    <Modal visible={visible && data != null} animationType="none" transparent onRequestClose={onClose} onShow={slideIn}>
      <View style={s.container}>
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
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    maxHeight: Dimensions.get('window').height * 0.78,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderWidth: 1,
    paddingBottom: 32,
    overflow: 'hidden',
  },
  handleWrap: { width: '100%', alignItems: 'center', paddingTop: 10, paddingBottom: 4 },
  handle: { width: 40, height: 4, backgroundColor: 'rgba(128,128,128,0.4)', borderRadius: 2 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 16,
    borderBottomWidth: 1,
  },
  sourceName: { fontWeight: '700' },
  sourceSub: { marginTop: 2 },
  closeBtn: {
    borderRadius: 20, width: 32, height: 32,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1,
  },
  row: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 14,
  },
  rowLabel: {},
  rowValue: { fontWeight: '600' },
});
