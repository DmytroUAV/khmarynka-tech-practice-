import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { WeatherData } from '../services/types';
import { getBestSource, getWorstSource, maxDeviation } from '../utils/aggregate';
import { getServiceInfo, ServiceInfo } from '../utils/serviceInfo';
import { SourceCard } from '../components/SourceCard';
import { SourceDetailModal } from '../components/SourceDetailModal';
import { ServiceInfoModal } from '../components/ServiceInfoModal';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';

export default function SourcesScreen() {
  const router = useRouter();
  const { t, lang } = useLanguage();
  const { theme, fs } = useTheme();
  const { data } = useLocalSearchParams<{ data: string }>();
  const [selectedSource, setSelectedSource] = useState<WeatherData | null>(null);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedInfo, setSelectedInfo] = useState<ServiceInfo | null>(null);
  const [infoVisible, setInfoVisible] = useState(false);

  const sources: WeatherData[] = useMemo(() => {
    try { return JSON.parse(data ?? '[]'); }
    catch { return []; }
  }, [data]);

  const avgTemp = sources.length
    ? sources.reduce((s, d) => s + d.temp, 0) / sources.length
    : 0;

  const showBadges = sources.length >= 2 && maxDeviation(sources, avgTemp) > 0.1;
  const bestSource = showBadges ? getBestSource(sources, avgTemp) : null;
  const worstSource = showBadges ? getWorstSource(sources, avgTemp) : null;

  function openInfo(sourceName: string) {
    const info = getServiceInfo(sourceName, lang);
    if (info) { setSelectedInfo(info); setInfoVisible(true); }
  }

  return (
    <View style={{ flex: 1 }}>
      <StatusBar barStyle={theme.statusBar} backgroundColor="transparent" translucent />
      <LinearGradient colors={theme.bgGrad} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => router.back()} style={{ padding: 4 }}>
            <Ionicons name="arrow-back-outline" size={fs(24)} color={theme.primary} />
          </TouchableOpacity>
          <Text style={[s.title, { color: theme.text, fontSize: fs(20) }]}>{t('detailsTitle')}</Text>
          <View style={{ width: 60 }} />
        </View>

        <ScrollView contentContainerStyle={s.list} keyboardShouldPersistTaps="handled">
          {sources.map((item) => (
            <SourceCard
              key={item.source}
              data={item}
              avgTemp={avgTemp}
              isBest={bestSource?.source === item.source}
              isWorst={worstSource?.source === item.source}
              showBadges={showBadges}
              onPress={() => { setSelectedSource(item); setDetailVisible(true); }}
              onInfoPress={() => openInfo(item.source)}
            />
          ))}
        </ScrollView>

        <SourceDetailModal
          visible={detailVisible}
          onClose={() => setDetailVisible(false)}
          data={selectedSource}
          avgTemp={avgTemp}
        />
        <ServiceInfoModal
          visible={infoVisible}
          onClose={() => setInfoVisible(false)}
          info={selectedInfo}
        />
      </SafeAreaView>
    </View>
  );
}

const s = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  back: {
    fontWeight: '600',
  },
  title: {
    fontWeight: '700',
  },
  list: {
    padding: 16,
    gap: 10,
  },
});
