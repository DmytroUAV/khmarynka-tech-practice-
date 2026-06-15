import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { WeatherData } from '../services/types';
import { getServiceInfo, ACCURACY_STARS, ACCURACY_COLOR } from '../utils/serviceInfo';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { GlassCard } from './GlassCard';

interface Props {
  data: WeatherData;
  avgTemp: number;
  isBest?: boolean;
  isWorst?: boolean;
  showBadges?: boolean;
  onPress?: () => void;
  onInfoPress?: () => void;
}

export function SourceCard({ data, avgTemp, isBest, isWorst, showBadges, onPress, onInfoPress }: Props) {
  const { t, lang } = useLanguage();
  const { theme, fs } = useTheme();
  const diff = Math.abs(data.temp - avgTemp);
  const highlight = diff > 3;
  const info = getServiceInfo(data.source, lang);

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.75}>
      <GlassCard style={highlight ? { borderColor: '#ef4444', borderWidth: 1 } : undefined} noPadding>
        <View style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 2 }}>
            <Text style={{ color: theme.textSec, fontSize: fs(13), flexShrink: 1 }}>{data.source}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              {showBadges && isBest && (
                <View style={{ backgroundColor: '#16a34a', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 }}>
                  <Text style={{ color: '#fff', fontSize: fs(11), fontWeight: '700' }}>{t('badgeBest')}</Text>
                </View>
              )}
              {showBadges && isWorst && (
                <View style={{ backgroundColor: '#b45309', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 }}>
                  <Text style={{ color: '#fff', fontSize: fs(11), fontWeight: '700' }}>{t('badgeWorst')}</Text>
                </View>
              )}
              {onInfoPress && (
                <TouchableOpacity
                  style={{ backgroundColor: theme.surface, borderRadius: 14, width: 28, height: 28, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.surfaceBorder }}
                  onPress={onInfoPress}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={{ color: theme.textSec, fontSize: fs(14), fontWeight: '700' }}>ℹ</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {info && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <Text style={{ color: ACCURACY_COLOR[info.accuracy], fontSize: fs(12), letterSpacing: 0.5 }}>
                {ACCURACY_STARS[info.accuracy]}
              </Text>
              <Text style={{ color: ACCURACY_COLOR[info.accuracy], fontSize: fs(12), fontWeight: '600' }}>
                {info.accuracyLabel} {t('accuracySuffix')}
              </Text>
            </View>
          )}

          <Text style={{ color: theme.text, fontSize: fs(32), fontWeight: '700' }}>
            {(data.temp ?? 0).toFixed(1)}°C
          </Text>
          <Text style={{ color: theme.textSec, fontSize: fs(15), marginTop: 2 }}>
            💧 {(data.humidity ?? 0).toFixed(0)}%
          </Text>
          <Text style={{ color: theme.textSec, fontSize: fs(15), marginTop: 2 }}>
            💨 {(data.wind ?? 0).toFixed(1)} м/с
          </Text>
          {highlight && (
            <Text style={{ color: '#fca5a5', fontSize: fs(12), marginTop: 6 }}>
              {t('deviationLabel')}: {diff.toFixed(1)}°C
            </Text>
          )}
          {onPress && (
            <Text style={{ color: theme.textMuted, fontSize: fs(11), marginTop: 8, textAlign: 'right' }}>
              {t('tapDetails')}
            </Text>
          )}
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
}
