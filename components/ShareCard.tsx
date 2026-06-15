import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { AggregatedWeather } from '../utils/aggregate';
import { Trust } from '../utils/trustLevel';
import { ForecastResult } from '../services/forecast';
import { wmoIcon } from '../utils/weatherIcon';
import { wmoDesc } from '../utils/translateDesc';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';

const C = {
  bg: '#ffffff',
  border: '#e2e8f0',
  rowBorder: '#e2e8f0',
  text: '#1a1a1a',
  textSec: '#4a5568',
  textMuted: '#94a3b8',
};

interface Props {
  city: string;
  weather: AggregatedWeather;
  trust: Trust;
  tab: 'today' | 'tomorrow' | 'week';
  forecast?: ForecastResult | null;
}

export function ShareCard({ city, weather, trust, tab, forecast }: Props) {
  const { t, lang } = useLanguage();
  const { fs } = useTheme();

  const trustLabel =
    trust.level === 'high' ? t('trustHigh') :
    trust.level === 'medium' ? t('trustMedium') :
    t('trustLow');

  return (
    <View style={s.card}>
      <Text style={[s.appName, { fontSize: fs(11) }]}>Хмаринка</Text>
      <Text style={[s.city, { fontSize: fs(15) }]}>{city}</Text>

      {tab === 'today' && (
        <View style={s.center}>
          <Text style={[s.bigTemp, { fontSize: fs(52) }]}>
            {(weather.temp ?? 0).toFixed(1)}°C
          </Text>
          <Text style={[s.detail, { fontSize: fs(15) }]}>
            💧 {(weather.humidity ?? 0).toFixed(0)}%  💨 {(weather.wind ?? 0).toFixed(1)} м/с
          </Text>
          <View style={[s.trustBadge, { backgroundColor: trust.color }]}>
            <Text style={[s.trustText, { fontSize: fs(13) }]}>{trustLabel}</Text>
          </View>
          <Text style={[s.sources, { fontSize: fs(11) }]}>
            {t('shareBasedOn')} {weather.sources.length} {t('shareSourcesSuffix')}
          </Text>
        </View>
      )}

      {tab === 'tomorrow' && forecast && (
        <View style={s.center}>
          <Text style={[s.dayLabel, { fontSize: fs(13) }]}>{forecast.tomorrow.date}</Text>
          <Text style={[s.bigTemp, { fontSize: fs(48) }]}>
            {forecast.tomorrow.tempMax.toFixed(0)}° / {forecast.tomorrow.tempMin.toFixed(0)}°
          </Text>
          <Text style={[s.desc, { fontSize: fs(14) }]}>
            {wmoIcon(forecast.tomorrow.weatherCode)} {wmoDesc(forecast.tomorrow.weatherCode, lang)}
          </Text>
          <Text style={[s.detail, { fontSize: fs(14) }]}>
            💨 {forecast.tomorrow.windMax.toFixed(1)} м/с  ☀️ {t('shareUV')} {forecast.tomorrow.uvIndex.toFixed(0)}
          </Text>
        </View>
      )}

      {tab === 'week' && forecast && (
        <View style={s.weekBlock}>
          {forecast.week.map((day, i) => (
            <View key={i} style={[s.weekRow, i < forecast.week.length - 1 && s.weekRowBorder]}>
              <Text style={[s.weekDay, { fontSize: fs(13) }]}>{day.date}</Text>
              <Text style={[s.weekDesc, { fontSize: fs(12) }]}>
                {wmoIcon(day.weatherCode)} {wmoDesc(day.weatherCode, lang)}
              </Text>
              <Text style={[s.weekTemp, { fontSize: fs(13) }]}>
                {day.tempMax.toFixed(0)}° / {day.tempMin.toFixed(0)}°
              </Text>
            </View>
          ))}
        </View>
      )}

      {tab !== 'today' && !forecast && (
        <Text style={[s.loading, { fontSize: fs(14) }]}>{t('loadingForecast')}</Text>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    width: 320, borderRadius: 16, padding: 20,
    borderWidth: 1, backgroundColor: C.bg, borderColor: C.border,
  },
  appName: { textAlign: 'center', marginBottom: 4, color: C.textMuted },
  city: { textAlign: 'center', marginBottom: 12, color: C.textSec, fontWeight: '500' },
  center: { alignItems: 'center' },
  bigTemp: { fontWeight: '800', textAlign: 'center', letterSpacing: -1, color: C.text },
  detail: { marginTop: 6, textAlign: 'center', color: C.textSec },
  trustBadge: { marginTop: 12, paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20 },
  trustText: { color: '#fff', fontWeight: '600' },
  sources: { marginTop: 8, color: C.textMuted },
  dayLabel: { marginBottom: 4, color: C.textMuted },
  desc: { marginTop: 4, color: C.textSec },
  loading: { textAlign: 'center', marginTop: 20, color: C.textMuted },
  weekBlock: { width: '100%' },
  weekRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: 8, alignItems: 'center',
  },
  weekRowBorder: { borderBottomWidth: 1, borderBottomColor: C.rowBorder },
  weekDay: { width: 60, color: C.textSec },
  weekDesc: { flex: 1, textAlign: 'center', color: C.textMuted },
  weekTemp: { fontWeight: '600', width: 70, textAlign: 'right', color: C.text },
});
