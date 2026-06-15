import React, { useEffect } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, ScrollView, Platform, Animated, Dimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import { ServiceInfo, ACCURACY_STARS, ACCURACY_COLOR } from '../utils/serviceInfo';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { useSwipeToDismiss } from '../hooks/useSwipeToDismiss';

interface Props {
  visible: boolean;
  onClose: () => void;
  info: ServiceInfo | null;
}

export function ServiceInfoModal({ visible, onClose, info }: Props) {
  const { t } = useLanguage();
  const { theme, fs } = useTheme();
  const { translateY, panHandlers, slideIn } = useSwipeToDismiss(onClose);

  useEffect(() => {
    if (visible && info != null) {
      const id = setTimeout(() => slideIn(), 30);
      return () => clearTimeout(id);
    }
  }, [visible, info]);

  const starsColor = info ? ACCURACY_COLOR[info.accuracy] : theme.primary;

  const sheetContent = (
    <>
      <View style={s.handleWrap} {...panHandlers}>
        <View style={s.handle} />
      </View>
      <View style={[s.header, { borderBottomColor: theme.surfaceBorder }]}>
        <View style={{ flex: 1 }}>
          <Text style={[s.title, { color: theme.text, fontSize: fs(17) }]}>{info?.fullName ?? ''}</Text>
          {info && (
            <View style={s.accuracyRow}>
              <Text style={[s.stars, { color: starsColor, fontSize: fs(14) }]}>{ACCURACY_STARS[info.accuracy]}</Text>
              <Text style={[s.accuracyLabel, { color: starsColor, fontSize: fs(13) }]}>
                {info.accuracyLabel} {t('accuracySuffix')}
              </Text>
            </View>
          )}
        </View>
        <TouchableOpacity
          style={[s.closeBtn, { backgroundColor: theme.surface, borderColor: theme.surfaceBorder }]}
          onPress={onClose}
        >
          <Text style={[s.closeText, { color: theme.textSec }]}>✕</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.body}>
        {info && (
          <>
            <Section label={t('sectionAbout')} text={info.description} theme={theme} fs={fs} />
            <Section label={t('sectionMethodology')} text={info.methodology} theme={theme} fs={fs} />
            <Section label={t('sectionReputation')} text={info.reputation} theme={theme} fs={fs} />
            <View style={[s.sourcesBlock, { backgroundColor: theme.surface, borderColor: theme.surfaceBorder }]}>
              <Text style={[s.sourcesTitle, { color: theme.textSec, fontSize: fs(12) }]}>{t('sectionSources')}</Text>
              <Text style={[s.sourcesText, { color: theme.textMuted, fontSize: fs(12) }]}>{info.sources}</Text>
            </View>
          </>
        )}
      </ScrollView>
    </>
  );

  return (
    <Modal visible={visible && info != null} animationType="none" transparent onRequestClose={onClose} onShow={slideIn}>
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

function Section({ label, text, theme, fs }: { label: string; text: string; theme: any; fs: (n: number) => number }) {
  return (
    <View style={s.section}>
      <Text style={[s.sectionTitle, { color: theme.textMuted, fontSize: fs(11) }]}>{label}</Text>
      <Text style={[s.sectionText, { color: theme.textSec, fontSize: fs(14) }]}>{text}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    maxHeight: Dimensions.get('window').height * 0.82,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderWidth: 1,
    paddingBottom: 32,
    overflow: 'hidden',
  },
  handleWrap: { width: '100%', alignItems: 'center', paddingTop: 10, paddingBottom: 4 },
  handle: { width: 40, height: 4, backgroundColor: 'rgba(128,128,128,0.4)', borderRadius: 2 },
  header: {
    flexDirection: 'row', alignItems: 'flex-start',
    paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1,
  },
  title: { fontWeight: '700' },
  accuracyRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  stars: { letterSpacing: 1 },
  accuracyLabel: { fontWeight: '600' },
  closeBtn: {
    borderRadius: 20, width: 32, height: 32,
    alignItems: 'center', justifyContent: 'center', marginLeft: 12, borderWidth: 1,
  },
  closeText: { fontSize: 16 },
  body: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 8 },
  section: { marginTop: 16 },
  sectionTitle: {
    fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6,
  },
  sectionText: { lineHeight: 21 },
  sourcesBlock: {
    marginTop: 20, borderRadius: 12, padding: 14, borderWidth: 1,
  },
  sourcesTitle: { fontWeight: '600', marginBottom: 6 },
  sourcesText: { lineHeight: 18, fontStyle: 'italic' },
});
