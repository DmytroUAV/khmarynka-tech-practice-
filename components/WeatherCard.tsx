import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AggregatedWeather } from '../utils/aggregate';
import { Trust } from '../utils/trustLevel';
import { WeatherData } from '../services/types';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { translateDesc, wmoDesc } from '../utils/translateDesc';
import { GlassCard } from './GlassCard';

interface Props {
  weather: AggregatedWeather;
  trust: Trust;
  city: string;
  bestSource?: WeatherData;
  onDetails?: () => void;
  onShare?: () => void;
  onFavorite?: () => void;
  isFav?: boolean;
}

function wmoIonicon(code?: number): React.ComponentProps<typeof Ionicons>['name'] {
  if (code == null) return 'thermometer-outline';
  if (code === 0) return 'sunny-outline';
  if (code === 1 || code === 2) return 'partly-sunny-outline';
  if (code === 3) return 'cloudy-outline';
  if (code <= 49) return 'rainy-outline';
  if (code <= 59) return 'rainy-outline';
  if (code <= 69) return 'rainy-outline';
  if (code <= 79) return 'snow-outline';
  if (code <= 82) return 'rainy-outline';
  if (code <= 84) return 'snow-outline';
  if (code <= 94) return 'rainy-outline';
  return 'thunderstorm-outline';
}

export function WeatherCard({ weather, trust, city, bestSource, onDetails, onShare, onFavorite, isFav }: Props) {
  const { t, lang } = useLanguage();
  const { theme, fs } = useTheme();

  const trustLabel =
    trust.level === 'high' ? t('trustHigh') :
    trust.level === 'medium' ? t('trustMedium') :
    t('trustLow');

  const trustWarning = trust.warning
    ? `${t('trustDiscrepancy')}: ${trust.warning.split(':').pop()?.trim() ?? ''}`
    : null;

  const weatherCode = bestSource?.weatherCode;
  const desc = weatherCode != null
    ? wmoDesc(weatherCode, lang)
    : translateDesc(bestSource?.description, lang);

  return (
    <GlassCard style={s.card} noPadding>
      <View style={s.inner}>
        <Text style={[s.city, { color: theme.textSec, fontSize: fs(14) }]}>{city}</Text>

        <Text style={[s.temp, { color: theme.text, fontSize: fs(72) }]}>
          {(weather.temp ?? 0).toFixed(1)}°
        </Text>

        {bestSource && (
          <View style={[s.compRow, { borderColor: theme.surfaceBorder }]}>
            <View style={s.compItem}>
              <Text style={[s.compLabel, { color: theme.textMuted, fontSize: fs(10) }]}>
                {t('avgLabel').toUpperCase()}
              </Text>
              <Text style={[s.compVal, { color: theme.text, fontSize: fs(20) }]}>
                {(weather.temp ?? 0).toFixed(1)}°
              </Text>
              <Text style={[s.compSub, { color: theme.textMuted, fontSize: fs(10) }]}>
                {weather.sources.length} {t('sourcesCount')}
              </Text>
            </View>
            <View style={[s.compDiv, { backgroundColor: theme.surfaceBorder }]} />
            <View style={s.compItem}>
              <Text style={[s.compLabel, { color: theme.textMuted, fontSize: fs(10) }]}>
                {t('bestLabel').toUpperCase()}
              </Text>
              <Text style={[s.compVal, { color: theme.primary, fontSize: fs(20) }]}>
                {(bestSource.temp ?? 0).toFixed(1)}°
              </Text>
              <Text style={[s.compSub, { color: theme.textMuted, fontSize: fs(10) }]}>
                {bestSource.source}
              </Text>
            </View>
          </View>
        )}

        {desc ? (
          <View style={s.descRow}>
            <Ionicons name={wmoIonicon(weatherCode)} size={fs(17)} color={theme.textSec} />
            <Text style={[s.desc, { color: theme.textSec, fontSize: fs(15) }]}>{desc}</Text>
          </View>
        ) : null}

        <View style={s.statsRow}>
          <View style={s.statItem}>
            <Ionicons name="water-outline" size={fs(16)} color={theme.textSec} />
            <Text style={[s.statText, { color: theme.textSec, fontSize: fs(15) }]}>
              {(weather.humidity ?? 0).toFixed(0)}%
            </Text>
          </View>
          <View style={s.statItem}>
            <Ionicons name="flag-outline" size={fs(16)} color={theme.textSec} />
            <Text style={[s.statText, { color: theme.textSec, fontSize: fs(15) }]}>
              {(weather.wind ?? 0).toFixed(1)} м/с
            </Text>
          </View>
        </View>

        <View style={[s.badge, { backgroundColor: trust.color }]}>
          <Text style={[s.badgeText, { fontSize: fs(13) }]}>{trustLabel}</Text>
        </View>

        {trustWarning && (
          <Text style={[s.warning, { fontSize: fs(12) }]}>
            <Ionicons name="warning-outline" size={fs(12)} color="#fca5a5" /> {trustWarning}
          </Text>
        )}

        <View style={s.actionRow}>
          {onDetails && (
            <TouchableOpacity
              style={[s.detailsBtn, { backgroundColor: theme.surface, borderColor: theme.surfaceBorder, flex: 1 }]}
              onPress={onDetails}
              activeOpacity={0.7}
            >
              <Ionicons name="list-outline" size={fs(16)} color={theme.primary} />
              <Text style={[s.detailsBtnText, { color: theme.primary, fontSize: fs(14) }]}>
                {t('detailsBtnCard')}
              </Text>
            </TouchableOpacity>
          )}
          {onFavorite && (
            <TouchableOpacity
              style={[s.shareBtn, { backgroundColor: theme.surface, borderColor: theme.surfaceBorder }]}
              onPress={onFavorite}
              activeOpacity={0.7}
            >
              <Ionicons
                name={isFav ? 'star' : 'star-outline'}
                size={fs(20)}
                color={isFav ? '#FFD700' : theme.textSec}
              />
            </TouchableOpacity>
          )}
          {onShare && (
            <TouchableOpacity
              style={[s.shareBtn, { backgroundColor: theme.surface, borderColor: theme.surfaceBorder }]}
              onPress={onShare}
              activeOpacity={0.7}
            >
              <Ionicons name="share-social-outline" size={fs(20)} color={theme.textSec} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </GlassCard>
  );
}

const s = StyleSheet.create({
  card: { marginVertical: 8 },
  inner: { padding: 20, alignItems: 'center' },
  city: { fontWeight: '500', marginBottom: 2, textAlign: 'center' },
  temp: { fontWeight: '800', letterSpacing: -3, textAlign: 'center', lineHeight: undefined },
  compRow: {
    flexDirection: 'row', borderRadius: 14, borderWidth: 1,
    marginTop: 10, marginBottom: 4, width: '100%', overflow: 'hidden',
  },
  compItem: { flex: 1, alignItems: 'center', paddingVertical: 10 },
  compDiv: { width: 1 },
  compLabel: { fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' },
  compVal: { fontWeight: '700', marginTop: 2 },
  compSub: { marginTop: 2 },
  descRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  desc: {},
  statsRow: { flexDirection: 'row', gap: 20, marginTop: 10 },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  statText: {},
  badge: { marginTop: 14, paddingHorizontal: 18, paddingVertical: 7, borderRadius: 20 },
  badgeText: { color: '#fff', fontWeight: '600' },
  warning: { color: '#fca5a5', marginTop: 8, textAlign: 'center' },
  actionRow: { flexDirection: 'row', gap: 10, marginTop: 16, width: '100%' },
  detailsBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 7, borderWidth: 1, borderRadius: 14, paddingVertical: 12,
  },
  detailsBtnText: { fontWeight: '600' },
  shareBtn: {
    borderWidth: 1, borderRadius: 14, paddingVertical: 12,
    paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center',
  },
});
