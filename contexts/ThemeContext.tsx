import React, { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { useColorScheme } from 'react-native';
import { AppTheme, FontScale, FONT_SCALES, ThemeMode, THEMES } from '../utils/theme';

interface ThemeContextValue {
  themeMode: ThemeMode;
  setThemeMode: (m: ThemeMode) => void;
  fontScale: FontScale;
  setFontScale: (f: FontScale) => void;
  theme: AppTheme;
  fs: (base: number) => number;
  notificationsEnabled: boolean;
  setNotificationsEnabled: (v: boolean) => void;
  notifHour: number;
  notifMinute: number;
  setNotifTime: (h: number, m: number) => void;
}

const ThemeContext = createContext<ThemeContextValue>({} as ThemeContextValue);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('dark');
  const [fontScale, setFontScaleState] = useState<FontScale>('normal');
  const [notificationsEnabled, setNotificationsEnabledState] = useState(false);
  const [notifHour, setNotifHour] = useState(10);
  const [notifMinute, setNotifMinute] = useState(0);

  useEffect(() => {
    (async () => {
      const [tm, fs, ne, nh, nm] = await Promise.all([
        SecureStore.getItemAsync('app_theme'),
        SecureStore.getItemAsync('app_font_scale'),
        SecureStore.getItemAsync('notif_enabled'),
        SecureStore.getItemAsync('notif_hour'),
        SecureStore.getItemAsync('notif_minute'),
      ]);
      const validModes: ThemeMode[] = ['dark', 'midnight', 'light', 'ocean', 'sunset', 'forest', 'auto'];
      if (tm && validModes.includes(tm as ThemeMode)) setThemeModeState(tm as ThemeMode);
      if (fs === 'small' || fs === 'normal' || fs === 'large' || fs === 'xlarge') setFontScaleState(fs);
      setNotificationsEnabledState(ne === '1');
      if (nh) setNotifHour(parseInt(nh, 10));
      if (nm) setNotifMinute(parseInt(nm, 10));
    })();
  }, []);

  const setThemeMode = async (m: ThemeMode) => {
    setThemeModeState(m);
    await SecureStore.setItemAsync('app_theme', m);
  };

  const setFontScale = async (f: FontScale) => {
    setFontScaleState(f);
    await SecureStore.setItemAsync('app_font_scale', f);
  };

  const setNotificationsEnabled = async (v: boolean) => {
    setNotificationsEnabledState(v);
    await SecureStore.setItemAsync('notif_enabled', v ? '1' : '0');
  };

  const setNotifTime = async (h: number, m: number) => {
    setNotifHour(h);
    setNotifMinute(m);
    await SecureStore.setItemAsync('notif_hour', String(h));
    await SecureStore.setItemAsync('notif_minute', String(m));
  };

  const resolvedKey = themeMode === 'auto'
    ? (system === 'light' ? 'light' : 'dark')
    : themeMode;

  const theme = THEMES[resolvedKey as Exclude<ThemeMode, 'auto'>];
  const scale = FONT_SCALES[fontScale];
  const fsFn = (base: number) => Math.round(base * scale);

  return (
    <ThemeContext.Provider value={{
      themeMode, setThemeMode,
      fontScale, setFontScale,
      theme, fs: fsFn,
      notificationsEnabled, setNotificationsEnabled,
      notifHour, notifMinute, setNotifTime,
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
