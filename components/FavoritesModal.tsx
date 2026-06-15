import React, { useState, useEffect } from 'react';
import {
  Modal, View, Text, TouchableOpacity,
  FlatList, StyleSheet, Platform, Animated,
} from 'react-native';
import { BlurView } from 'expo-blur';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { SavedCity, getPrimaryCity, setPrimaryCity } from '../utils/favorites';
import { useSwipeToDismiss } from '../hooks/useSwipeToDismiss';

interface Props {
  visible: boolean;
  onClose: () => void;
  favorites: SavedCity[];
  onSelect: (city: SavedCity) => void;
  onRemove: (city: SavedCity) => void;
}

export function FavoritesModal({ visible, onClose, favorites, onSelect, onRemove }: Props) {
  const { t, lang } = useLanguage();
  const { theme, fs } = useTheme();
  const [primaryLat, setPrimaryLat] = useState<number | null>(null);
  const [primaryLon, setPrimaryLon] = useState<number | null>(null);
  const { translateY, panHandlers, slideIn } = useSwipeToDismiss(onClose);

  useEffect(() => {
    if (!visible) return;
    getPrimaryCity().then(city => {
      setPrimaryLat(city?.lat ?? null);
      setPrimaryLon(city?.lon ?? null);
    });
  }, [visible, favorites]);

  function isPrimary(item: SavedCity) {
    if (primaryLat === null || primaryLon === null) return false;
    return Math.abs(item.lat - primaryLat) < 0.01 && Math.abs(item.lon - primaryLon) < 0.01;
  }

  async function handleSetPrimary(item: SavedCity) {
    await setPrimaryCity(item);
    setPrimaryLat(item.lat);
    setPrimaryLon(item.lon);
  }

  const sheetContent = (
    <View style={s.inner}>
      <View style={s.handleWrap} {...panHandlers}>
        <View style={s.handleBar} />
      </View>
      <Text style={[s.title, { color: theme.text, fontSize: fs(18) }]}>{t('favoritesTitle')}</Text>

      {favorites.length === 0 ? (
        <Text style={[s.empty, { color: theme.textMuted, fontSize: fs(14) }]}>{t('favoritesEmpty')}</Text>
      ) : (
        <>
          <Text style={[s.hint, { color: theme.textMuted, fontSize: fs(12) }]}>
            {lang === 'uk' ? 'Натисніть на будинок щоб обрати основне місто для сповіщень' : 'Tap the home icon to set the primary city for notifications'}
          </Text>
          <FlatList
            data={favorites}
            keyExtractor={(item) => `${item.lat}_${item.lon}`}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              const primary = isPrimary(item);
              return (
                <TouchableOpacity
                  style={[s.item, { borderBottomColor: theme.surfaceBorder }]}
                  onPress={() => { onSelect(item); onClose(); }}
                  activeOpacity={0.7}
                >
                  <TouchableOpacity
                    onPress={() => handleSetPrimary(item)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    style={{ marginRight: 10 }}
                  >
                    <Ionicons
                      name={primary ? 'home' : 'home-outline'}
                      size={fs(20)}
                      color={primary ? theme.primary : theme.textMuted}
                    />
                  </TouchableOpacity>
                  <Text style={[s.itemText, { color: theme.text, fontSize: fs(15) }]} numberOfLines={1}>
                    {item.label}
                  </Text>
                  <TouchableOpacity
                    onPress={() => onRemove(item)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Ionicons name="close-circle-outline" size={fs(22)} color={theme.textMuted} />
                  </TouchableOpacity>
                </TouchableOpacity>
              );
            }}
            ItemSeparatorComponent={() => <View style={[s.separator, { backgroundColor: theme.surfaceBorder }]} />}
            style={{ maxHeight: 340 }}
          />
        </>
      )}
    </View>
  );

  return (
    <Modal visible={visible} animationType="none" transparent onRequestClose={onClose} onShow={slideIn}>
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
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    borderWidth: 1, overflow: 'hidden',
  },
  inner: { padding: 20, paddingBottom: 40 },
  handleWrap: { width: '100%', alignItems: 'center', paddingTop: 4, paddingBottom: 12 },
  handleBar: { width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(128,128,128,0.4)' },
  title: { fontWeight: '700', marginBottom: 8 },
  hint: { marginBottom: 12, lineHeight: 16 },
  empty: { textAlign: 'center', paddingVertical: 32 },
  item: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  itemText: { flex: 1, fontWeight: '500', marginRight: 12 },
  separator: { height: 1, opacity: 0.5 },
});
