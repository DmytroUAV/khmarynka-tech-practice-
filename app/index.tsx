import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  ActivityIndicator, StyleSheet, Alert,
  Keyboard, ScrollView, Animated, Easing, StatusBar, Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as SecureStore from 'expo-secure-store';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import Ionicons from '@expo/vector-icons/Ionicons';

import { OnboardingModal } from '../components/OnboardingModal';
import { SettingsModal } from '../components/SettingsModal';
import { FavoritesModal } from '../components/FavoritesModal';
import { TutorialOverlay, TutorialTarget } from '../components/TutorialOverlay';
import { WeatherCard } from '../components/WeatherCard';
import { ShareBottomSheet } from '../components/ShareBottomSheet';
import { GlassCard } from '../components/GlassCard';
import { BottomBar } from '../components/BottomBar';

import { geocode, searchCities, reverseGeocode, CityResult } from '../utils/geocoding';
import { fetchOpenWeather } from '../services/openweather';
import { fetchOpenMeteo } from '../services/openmeteo';
import { fetchWeatherAPI } from '../services/weatherapi';
import { fetchVisualCrossing } from '../services/visualcrossing';
import { fetchTomorrowIO } from '../services/tomorrowio';
import { fetchMeteoblue } from '../services/meteoblue';
import { fetchMeteosource } from '../services/meteosource';
import { fetchWeatherbit } from '../services/weatherbit';
import { fetchMSNWeather } from '../services/msnweather';
import { WeatherData } from '../services/types';
import { aggregate, AggregatedWeather, getBestSource } from '../utils/aggregate';
import { getTrustLevel, Trust } from '../utils/trustLevel';
import {
  SavedCity, getFavorites, addFavorite, removeFavorite,
  saveLastCity, getLastCity,
} from '../utils/favorites';
import { simplifyCity } from '../utils/cityName';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';

const KYIV: SavedCity = { label: 'Київ, Україна', lat: 50.4501, lon: 30.5234 };
const SEARCH_PANEL_H = 60;

export default function HomeScreen() {
  const router = useRouter();
  const { t, lang } = useLanguage();
  const { theme, fs } = useTheme();
  const insets = useSafeAreaInsets();
  const barH = 58 + Math.max(insets.bottom, 12);

  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [weather, setWeather] = useState<AggregatedWeather | null>(null);
  const [trust, setTrust] = useState<Trust | null>(null);
  const [bestSource, setBestSource] = useState<WeatherData | null>(null);
  const [shareVisible, setShareVisible] = useState(false);
  const [currentLat, setCurrentLat] = useState(0);
  const [currentLon, setCurrentLon] = useState(0);
  const [cityName, setCityName] = useState('');
  const [suggestions, setSuggestions] = useState<CityResult[]>([]);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [favorites, setFavorites] = useState<SavedCity[]>([]);
  const [isFav, setIsFav] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const searchAnim = useRef(new Animated.Value(0)).current;
  const kbTransY = useRef(new Animated.Value(0)).current;
  const toastAnim = useRef(new Animated.Value(0)).current;
  const weatherAnim = useRef(new Animated.Value(0)).current;
  const [toastMsg, setToastMsg] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const inputRef = useRef<TextInput>(null);

  const searchRef = useRef<View>(null);
  const gpsRef = useRef<View>(null);
  const favsRef = useRef<View>(null);
  const settingsRef = useRef<View>(null);

  const tutorialTargets: TutorialTarget[] = [
    { key: 'search', ref: searchRef as React.RefObject<View>, label: t('tutorialSearch') },
    { key: 'gps', ref: gpsRef as React.RefObject<View>, label: t('tutorialGPS') },
    { key: 'favorites', ref: favsRef as React.RefObject<View>, label: t('tutorialFavorites') },
    { key: 'settings', ref: settingsRef as React.RefObject<View>, label: t('tutorialSettings') },
    { key: 'settings_menu', label: t('tutorialSettingsMenu') },
    { key: 'details', label: t('tutorialDetails') },
  ];

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', e => {
      Animated.timing(kbTransY, {
        toValue: -e.endCoordinates.height,
        duration: 220,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      }).start();
    });
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      Animated.timing(kbTransY, {
        toValue: 0,
        duration: 260,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      }).start();
    });
    return () => { show.remove(); hide.remove(); };
  }, []);

  useEffect(() => {
    getFavorites().then(setFavorites);
    SecureStore.getItemAsync('onboarding_done').then(async val => {
      if (!val) {
        setShowOnboarding(true);
        return;
      }
      const last = await getLastCity();
      if (last) {
        setCity(last.label);
        fetchWeatherData(last.lat, last.lon, last.label);
      } else {
        autoGeolocate();
      }
    });
  }, []);

  useEffect(() => {
    if (!currentLat && !currentLon) return;
    setIsFav(favorites.some(
      f => Math.abs(f.lat - currentLat) < 0.01 && Math.abs(f.lon - currentLon) < 0.01
    ));
  }, [currentLat, currentLon, favorites]);

  function toggleSearch() {
    const toValue = searchOpen ? 0 : 1;
    Animated.spring(searchAnim, { toValue, useNativeDriver: false, tension: 60, friction: 9 }).start();
    setSearchOpen(v => !v);
    if (!searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 200);
    } else {
      Keyboard.dismiss();
      setSuggestions([]);
    }
  }

  async function confirmOnboarding() {
    await SecureStore.setItemAsync('onboarding_done', '1');
    setShowOnboarding(false);
    autoGeolocate();
  }

  function showToast(msg: string) {
    setToastMsg(msg);
    toastAnim.setValue(0);
    Animated.sequence([
      Animated.timing(toastAnim, { toValue: 1, duration: 220, useNativeDriver: true }),
      Animated.delay(3200),
      Animated.timing(toastAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
  }

  async function autoGeolocate() {
    showToast(lang === 'uk' ? 'Визначення місцезнаходження...' : 'Getting location...');
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        await fetchWeatherData(KYIV.lat, KYIV.lon, KYIV.label);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude, longitude } = loc.coords;
      const name = await reverseGeocode(latitude, longitude, lang) || KYIV.label;
      await fetchWeatherData(latitude, longitude, name);
    } catch {
      await fetchWeatherData(KYIV.lat, KYIV.lon, KYIV.label);
    } finally {
      setLocating(false);
    }
  }

  useEffect(() => {
    if (city.trim().length < 2) { setSuggestions([]); return; }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const results = await searchCities(city.trim(), lang);
        setSuggestions(results);
      } catch {}
    }, 350);
    return () => clearTimeout(debounceRef.current);
  }, [city, lang]);

  async function fetchWeatherData(lat: number, lon: number, name: string) {
    setCurrentLat(lat);
    setCurrentLon(lon);
    setLoading(true);
    setWeather(null);
    setSuggestions([]);
    Keyboard.dismiss();
    setSearchOpen(false);
    Animated.spring(searchAnim, { toValue: 0, useNativeDriver: false }).start();
    try {
      const results = await Promise.allSettled([
        fetchOpenWeather(lat, lon),
        fetchOpenMeteo(lat, lon),
        fetchWeatherAPI(lat, lon),
        fetchVisualCrossing(lat, lon),
        fetchTomorrowIO(lat, lon),
        fetchMeteoblue(lat, lon),
        fetchMeteosource(lat, lon),
        fetchWeatherbit(lat, lon),
        fetchMSNWeather(lat, lon),
      ]);
      const sources = results
        .filter((r): r is PromiseFulfilledResult<WeatherData> => r.status === 'fulfilled')
        .map(r => r.value);
      if (sources.length < 2) throw new Error(t('errorNoSources'));
      const agg = aggregate(sources);
      const tr = getTrustLevel(sources.map(s => s.temp));
      weatherAnim.setValue(0);
      setWeather(agg);
      setTrust(tr);
      setCityName(simplifyCity(name));
      Animated.timing(weatherAnim, {
        toValue: 1, duration: 420,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
      setBestSource(sources.length >= 2 ? getBestSource(sources, agg.temp) : null);
      await saveLastCity({ label: name, lat, lon });
    } catch (e: any) {
      Alert.alert(t('errorTitle'), e.message ?? t('errorCityNotFound'));
    } finally {
      setLoading(false);
    }
  }

  async function search() {
    if (!city.trim()) return;
    setSuggestions([]);
    try {
      const coords = await geocode(city.trim(), lang);
      await fetchWeatherData(coords.lat, coords.lon, coords.name);
    } catch (e: any) {
      Alert.alert(t('errorTitle'), e.message ?? t('errorCityNotFound'));
      setLoading(false);
    }
  }

  async function selectCity(c: CityResult) {
    const district = c.admin2?.trim() ? `, ${c.admin2}` : '';
    const region = c.admin1?.trim() ? `, ${c.admin1}` : '';
    const label = `${c.name}${district}${region}, ${c.country}`;
    setCity(c.name);
    await fetchWeatherData(c.lat, c.lon, label);
  }

  async function toggleFavorite() {
    if (!currentLat && !currentLon) return;
    const entry: SavedCity = { label: cityName, lat: currentLat, lon: currentLon };
    if (isFav) {
      setFavorites(await removeFavorite(currentLat, currentLon));
    } else {
      setFavorites(await addFavorite(entry));
    }
  }

  const panelOp = searchAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const panelTY = searchAnim.interpolate({ inputRange: [0, 1], outputRange: [SEARCH_PANEL_H, 0] });

  const hasExtra = bestSource && (
    bestSource.feelsLike != null || bestSource.uvIndex != null ||
    bestSource.pressure != null || bestSource.visibility != null
  );

  return (
    <View style={{ flex: 1 }}>
      <StatusBar barStyle={theme.statusBar} backgroundColor="transparent" translucent />
      <LinearGradient colors={theme.bgGrad} style={StyleSheet.absoluteFill} />

      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <View style={s.header}>
          <Text style={[s.appTitle, { color: theme.text, fontSize: fs(32) }]}>Хмаринка</Text>
          <Text style={[s.appAuthor, { color: theme.textMuted, fontSize: fs(9) }]}>by Rakovskyi Dmytro</Text>
        </View>

        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[s.scroll, { paddingBottom: barH + 24 }]}
        >
          {loading && (
            <View style={{ marginTop: 60, alignItems: 'center' }}>
              <ActivityIndicator size="large" color={theme.primary} />
            </View>
          )}

          {weather && trust && (
            <Animated.View style={{ opacity: weatherAnim }}>
              <WeatherCard
                weather={weather}
                trust={trust}
                city={cityName}
                bestSource={bestSource ?? undefined}
                onDetails={() => router.push({ pathname: '/sources', params: { data: JSON.stringify(weather.sources) } })}
                onShare={() => setShareVisible(true)}
                onFavorite={toggleFavorite}
                isFav={isFav}
              />

              {hasExtra && (
                <GlassCard style={s.extraCard}>
                  <View style={s.extraGrid}>
                    {bestSource!.feelsLike != null && (
                      <View style={s.extraItem}>
                        <Ionicons name="thermometer-outline" size={fs(20)} color={theme.primary} />
                        <Text style={[s.extraLabel, { color: theme.textMuted, fontSize: fs(10) }]}>
                          {lang === 'uk' ? 'ВІДЧУВАЄТЬСЯ' : 'FEELS LIKE'}
                        </Text>
                        <Text style={[s.extraVal, { color: theme.text, fontSize: fs(18) }]}>
                          {bestSource!.feelsLike!.toFixed(1)}°
                        </Text>
                      </View>
                    )}
                    {bestSource!.pressure != null && (
                      <View style={s.extraItem}>
                        <Ionicons name="speedometer-outline" size={fs(20)} color={theme.primary} />
                        <Text style={[s.extraLabel, { color: theme.textMuted, fontSize: fs(10) }]}>
                          {lang === 'uk' ? 'ТИСК' : 'PRESSURE'}
                        </Text>
                        <Text style={[s.extraVal, { color: theme.text, fontSize: fs(18) }]}>
                          {bestSource!.pressure!.toFixed(0)} hPa
                        </Text>
                      </View>
                    )}
                    {bestSource!.visibility != null && (
                      <View style={s.extraItem}>
                        <Ionicons name="eye-outline" size={fs(20)} color={theme.primary} />
                        <Text style={[s.extraLabel, { color: theme.textMuted, fontSize: fs(10) }]}>
                          {lang === 'uk' ? 'ВИДИМІСТЬ' : 'VISIBILITY'}
                        </Text>
                        <Text style={[s.extraVal, { color: theme.text, fontSize: fs(18) }]}>
                          {bestSource!.visibility!.toFixed(0)} км
                        </Text>
                      </View>
                    )}
                    {bestSource!.uvIndex != null && (
                      <View style={s.extraItem}>
                        <Ionicons name="sunny-outline" size={fs(20)} color={theme.primary} />
                        <Text style={[s.extraLabel, { color: theme.textMuted, fontSize: fs(10) }]}>
                          {lang === 'uk' ? 'УФ-ІНДЕКС' : 'UV INDEX'}
                        </Text>
                        <Text style={[s.extraVal, { color: theme.text, fontSize: fs(18) }]}>
                          {bestSource!.uvIndex!.toFixed(0)}
                        </Text>
                      </View>
                    )}
                  </View>
                </GlassCard>
              )}
            </Animated.View>
          )}

          {!loading && !weather && (
            <View style={s.emptyState}>
              <Ionicons name="cloud-outline" size={fs(72)} color={theme.textMuted} />
              <Text style={[s.emptyText, { color: theme.textMuted, fontSize: fs(15) }]}>
                {lang === 'uk' ? 'Введіть місто для прогнозу' : 'Enter a city to see forecast'}
              </Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>

      {suggestions.length > 0 && searchOpen && (
        <Animated.View style={[s.suggestions, {
          bottom: barH + SEARCH_PANEL_H + 4,
          transform: [{ translateY: kbTransY }],
        }]}>
          <GlassCard noPadding>
            {suggestions.map((item, i) => (
              <TouchableOpacity
                key={`${item.lat}-${item.lon}`}
                style={[s.suggestion, i < suggestions.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.surfaceBorder }]}
                onPress={() => selectCity(item)}
              >
                <Ionicons name="location-outline" size={14} color={theme.textMuted} />
                <Text style={[s.suggText, { color: theme.text, fontSize: fs(14) }]}>
                  {item.name}{item.admin2?.trim() ? `, ${item.admin2}` : ''}{item.admin1?.trim() ? `, ${item.admin1}` : ''}, {item.country}
                </Text>
              </TouchableOpacity>
            ))}
          </GlassCard>
        </Animated.View>
      )}

      <Animated.View style={[s.searchPanelWrap, {
        bottom: barH + 2,
        transform: [{ translateY: kbTransY }],
      }]}>
        <Animated.View
          pointerEvents={searchOpen ? 'auto' : 'none'}
          style={{ opacity: panelOp, transform: [{ translateY: panelTY }] }}
        >
          <View style={[s.searchInner, {
            backgroundColor: Platform.OS === 'ios' ? theme.surface : theme.surfaceAndroid,
            borderColor: theme.surfaceBorder,
          }]}>
            <TextInput
              ref={inputRef}
              style={[s.input, { color: theme.text, fontSize: fs(16) }]}
              placeholder={t('searchPlaceholder')}
              placeholderTextColor={theme.textMuted}
              value={city}
              onChangeText={setCity}
              onSubmitEditing={search}
              returnKeyType="search"
            />
          </View>
        </Animated.View>
      </Animated.View>

      <Animated.View style={[s.bottomBarWrap, { transform: [{ translateY: kbTransY }] }]}>
        <BottomBar
        buttons={[
          {
            icon: searchOpen ? 'close-outline' : 'search-outline',
            onPress: toggleSearch,
            active: searchOpen,
            ref: searchRef as any,
          },
          {
            icon: 'location-outline',
            onPress: autoGeolocate,
            active: locating,
            ref: gpsRef as any,
          },
          {
            icon: isFav ? 'star' : 'star-outline',
            onPress: () => setShowFavorites(true),
            active: isFav,
            ref: favsRef as any,
          },
          {
            icon: 'settings-outline',
            onPress: () => setShowSettings(true),
            active: showSettings,
            ref: settingsRef as any,
          },
        ]}
        />
      </Animated.View>

      <OnboardingModal
        visible={showOnboarding}
        onDone={confirmOnboarding}
        onStartTutorial={() => setShowTutorial(true)}
      />

      <SettingsModal visible={showSettings} onClose={() => setShowSettings(false)} />

      <FavoritesModal
        visible={showFavorites}
        onClose={() => setShowFavorites(false)}
        favorites={favorites}
        onSelect={async (f) => { setCity(f.label); await fetchWeatherData(f.lat, f.lon, f.label); }}
        onRemove={async (f) => setFavorites(await removeFavorite(f.lat, f.lon))}
      />

      <TutorialOverlay
        visible={showTutorial}
        targets={tutorialTargets}
        onDone={() => setShowTutorial(false)}
      />

      {weather && trust && (
        <ShareBottomSheet
          visible={shareVisible}
          onClose={() => setShareVisible(false)}
          weather={weather}
          trust={trust}
          city={cityName}
          lat={currentLat}
          lon={currentLon}
        />
      )}

      {toastMsg ? (
        <Animated.View
          pointerEvents="none"
          style={[s.toast, {
            backgroundColor: theme.surfaceAndroid,
            borderColor: theme.surfaceBorder,
            bottom: barH + 80,
            opacity: toastAnim,
            transform: [{
              translateY: toastAnim.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }),
            }],
          }]}
        >
          <Ionicons name="locate-outline" size={16} color={theme.primary} />
          <Text style={[s.toastText, { color: theme.text, fontSize: fs(13) }]}>{toastMsg}</Text>
        </Animated.View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  header: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  appTitle: {
    fontWeight: '800',
    letterSpacing: 2,
    textAlign: 'center',
  },
  appAuthor: {
    textAlign: 'center',
    letterSpacing: 0.5,
    marginTop: 2,
    opacity: 0.7,
  },
  scroll: {
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 80,
    gap: 16,
  },
  emptyText: {
    textAlign: 'center',
    opacity: 0.7,
  },
  extraCard: {
    marginTop: 12,
    marginBottom: 8,
  },
  extraGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  extraItem: {
    width: '33.33%',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 4,
  },
  extraLabel: {
    fontWeight: '700',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  extraVal: {
    fontWeight: '700',
  },
  searchPanelWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 40,
  },
  bottomBarWrap: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  searchInner: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  input: {
    height: 52,
    paddingHorizontal: 16,
  },
  suggestions: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 50,
    maxHeight: 280,
  },
  suggestion: {
    paddingHorizontal: 16,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  suggText: {
    lineHeight: 20,
    flex: 1,
  },
  toast: {
    position: 'absolute',
    left: 40,
    right: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 24,
    borderWidth: 1,
    zIndex: 200,
    alignSelf: 'center',
  },
  toastText: {
    fontWeight: '600',
  },
});
