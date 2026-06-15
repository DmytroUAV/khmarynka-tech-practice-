import React, { useState } from 'react';
import {
  Modal, View, Text, TouchableOpacity,
  StyleSheet, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { getStrings, Lang } from '../utils/i18n';
import { ThemeMode } from '../utils/theme';

interface Props {
  visible: boolean;
  onDone: () => void;
  onStartTutorial: () => void;
}

export function OnboardingModal({ visible, onDone, onStartTutorial }: Props) {
  const { lang, setLang } = useLanguage();
  const { themeMode, setThemeMode, theme, fs } = useTheme();
  const [step, setStep] = useState(0);

  const t = getStrings(lang);

  function goNext() {
    if (step < 4) setStep(s => s + 1);
  }

  function handleFinish() {
    onDone();
    onStartTutorial();
  }

  function renderLang() {
    return (
      <View style={s.stepWrap}>
        <Text style={[s.stepTitle, { color: theme.text, fontSize: fs(26) }]}>{t.onboardLangTitle}</Text>
        <Text style={[s.stepSub, { color: theme.textSec, fontSize: fs(15) }]}>{t.onboardLangSub}</Text>
        <View style={s.langRow}>
          {(['uk', 'en'] as Lang[]).map((l) => (
            <TouchableOpacity
              key={l}
              onPress={() => setLang(l)}
              style={[s.langBtn, { borderColor: lang === l ? theme.primary : theme.surfaceBorder, backgroundColor: lang === l ? theme.primary : theme.surface }]}
            >
              <Text style={[s.langBtnText, { fontSize: fs(16), color: lang === l ? '#fff' : theme.text }]}>
                {l === 'uk' ? 'Українська' : 'English'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity style={[s.nextBtn, { backgroundColor: theme.primary }]} onPress={goNext}>
          <Text style={[s.nextBtnText, { fontSize: fs(15) }]}>{t.onboardNext}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  function renderTheme() {
    const THEMES: { key: ThemeMode; label: string; icon: React.ComponentProps<typeof Ionicons>['name'] }[] = [
      { key: 'dark', label: t.themeDark, icon: 'moon-outline' },
      { key: 'light', label: t.themeLight, icon: 'sunny-outline' },
      { key: 'auto', label: t.themeAuto, icon: 'contrast-outline' },
    ];
    return (
      <View style={s.stepWrap}>
        <Text style={[s.stepTitle, { color: theme.text, fontSize: fs(26) }]}>{t.onboardThemeTitle}</Text>
        <Text style={[s.stepSub, { color: theme.textSec, fontSize: fs(15) }]}>{t.onboardThemeSub}</Text>
        <View style={s.themeRow}>
          {THEMES.map(({ key, label, icon }) => (
            <TouchableOpacity
              key={key}
              onPress={() => setThemeMode(key)}
              style={[s.themeCard, {
                backgroundColor: theme.surface,
                borderColor: themeMode === key ? theme.primary : theme.surfaceBorder,
                borderWidth: themeMode === key ? 2 : 1,
              }]}
            >
              <Ionicons name={icon} size={28} color={themeMode === key ? theme.primary : theme.textSec} />
              <Text style={[s.themeLabel, { color: theme.text, fontSize: fs(13) }]}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity style={[s.nextBtn, { backgroundColor: theme.primary }]} onPress={goNext}>
          <Text style={[s.nextBtnText, { fontSize: fs(15) }]}>{t.onboardNext}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  function renderDataUsage() {
    return (
      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.stepWrap} showsVerticalScrollIndicator={false}>
        <Text style={[s.stepTitle, { color: theme.text, fontSize: fs(22) }]}>{t.onboardDataUsageTitle}</Text>

        <View style={[s.infoBlock, { backgroundColor: theme.surface, borderColor: theme.surfaceBorder }]}>
          <View style={s.infoItem}>
            <View style={s.infoHeader}>
              <Ionicons name="location-outline" size={fs(15)} color={theme.primary} />
              <Text style={[{ fontWeight: '600', color: theme.text, fontSize: fs(14) }]}>{t.onboardGeoTitle}</Text>
            </View>
            <Text style={[{ color: theme.textSec, fontSize: fs(13), lineHeight: 19 }]}>{t.onboardGeoDesc}</Text>
          </View>
          <View style={[s.divider, { backgroundColor: theme.surfaceBorder }]} />
          <View style={s.infoItem}>
            <View style={s.infoHeader}>
              <Ionicons name="wifi-outline" size={fs(15)} color={theme.primary} />
              <Text style={[{ fontWeight: '600', color: theme.text, fontSize: fs(14) }]}>{t.onboardNetTitle}</Text>
            </View>
            <Text style={[{ color: theme.textSec, fontSize: fs(13), lineHeight: 19 }]}>{t.onboardNetDesc}</Text>
          </View>
          <View style={[s.divider, { backgroundColor: theme.surfaceBorder }]} />
          <View style={s.infoItem}>
            <View style={s.infoHeader}>
              <Ionicons name="lock-closed-outline" size={fs(15)} color={theme.primary} />
              <Text style={[{ fontWeight: '600', color: theme.text, fontSize: fs(14) }]}>{t.onboardNoCamTitle}</Text>
            </View>
            <Text style={[{ color: theme.textSec, fontSize: fs(13), lineHeight: 19 }]}>{t.onboardNoCamDesc}</Text>
          </View>
        </View>

        <View style={[s.noList, { backgroundColor: theme.surface, borderColor: theme.surfaceBorder }]}>
          <Text style={[s.noTitle, { color: theme.textSec, fontSize: fs(12) }]}>{t.onboardDataNoTitle}</Text>
          {[t.onboardDataNo1, t.onboardDataNo2, t.onboardDataNo3, t.onboardDataNo4].map((item, i) => (
            <View key={i} style={s.noItem}>
              <Ionicons name="checkmark-outline" size={fs(14)} color={theme.primary} />
              <Text style={[{ color: theme.textSec, fontSize: fs(13), flex: 1 }]}>{item}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity style={[s.nextBtn, { backgroundColor: theme.primary }]} onPress={goNext}>
          <Text style={[s.nextBtnText, { fontSize: fs(15) }]}>{t.onboardNext}</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  function renderFirstSearch() {
    return (
      <View style={s.stepWrap}>
        <Ionicons name="search-outline" size={64} color={theme.primary} style={{ textAlign: 'center', marginBottom: 12 }} />
        <Text style={[s.stepTitle, { color: theme.text, fontSize: fs(24) }]}>{t.onboardFirstSearchTitle}</Text>
        <Text style={[s.stepSub, { color: theme.textSec, fontSize: fs(15), textAlign: 'center' }]}>{t.onboardFirstSearchSub}</Text>
        <TouchableOpacity style={[s.nextBtn, { backgroundColor: theme.primary, marginTop: 32 }]} onPress={goNext}>
          <Text style={[s.nextBtnText, { fontSize: fs(15) }]}>{t.onboardNext}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  function renderTutorial() {
    return (
      <View style={s.stepWrap}>
        <Ionicons name="cloud-outline" size={64} color={theme.primary} style={{ textAlign: 'center', marginBottom: 12 }} />
        <Text style={[s.stepTitle, { color: theme.text, fontSize: fs(24) }]}>{t.onboardTutorialTitle}</Text>
        <Text style={[s.stepSub, { color: theme.textSec, fontSize: fs(15), textAlign: 'center' }]}>{t.onboardTutorialSub}</Text>
        <TouchableOpacity style={[s.nextBtn, { backgroundColor: theme.primary, marginTop: 32 }]} onPress={handleFinish}>
          <Text style={[s.nextBtnText, { fontSize: fs(15) }]}>{t.onboardTutorialDone}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const STEPS = [renderLang, renderTheme, renderDataUsage, renderFirstSearch, renderTutorial];

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <LinearGradient colors={theme.bgGrad} style={StyleSheet.absoluteFill} />
      <View style={s.dots}>
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={i} style={[s.dot, { backgroundColor: i === step ? theme.primary : theme.textMuted }]} />
        ))}
      </View>
      <View style={s.content}>
        {STEPS[step]()}
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingTop: 60,
    paddingBottom: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  stepWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 20,
  },
  stepTitle: {
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  stepSub: {
    textAlign: 'center',
    marginBottom: 28,
    lineHeight: 22,
  },
  langRow: {
    gap: 12,
    marginBottom: 28,
  },
  langBtn: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
  },
  langBtnText: {
    fontWeight: '600',
  },
  themeRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 28,
    justifyContent: 'center',
  },
  themeCard: {
    flex: 1,
    paddingVertical: 20,
    borderRadius: 16,
    alignItems: 'center',
    gap: 8,
  },
  themeLabel: {
    fontWeight: '600',
  },
  infoBlock: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  infoItem: {
    paddingVertical: 8,
    gap: 4,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  divider: {
    height: 1,
    marginVertical: 2,
  },
  noList: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 20,
  },
  noTitle: {
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  noItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginBottom: 4,
  },
  nextBtn: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  nextBtnText: {
    color: '#fff',
    fontWeight: '700',
  },
});
