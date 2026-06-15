import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';
import { getPrimaryCity } from './favorites';
import { wmoDesc } from './translateDesc';

const TASK = 'daily-weather-check';
const NOTIF_ID_KEY = 'daily_notif_id';
const NOTIF_HOUR_KEY = 'notif_hour_v1';
const NOTIF_MIN_KEY = 'notif_min_v1';

export const IS_EXPO_GO = Constants.executionEnvironment === 'storeClient';

const RAIN_CODES = new Set([51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99]);
const SNOW_CODES = new Set([71, 73, 75]);
const THUNDER_CODES = new Set([95, 96, 99]);

function notif(): (typeof import('expo-notifications')) | null {
  if (IS_EXPO_GO) return null;
  try {
    return require('expo-notifications') as typeof import('expo-notifications');
  } catch {
    return null;
  }
}

function conditionLabel(code: number, lang: 'uk' | 'en'): string {
  if (THUNDER_CODES.has(code)) return lang === 'uk' ? 'Гроза' : 'Thunderstorm';
  if (RAIN_CODES.has(code)) return lang === 'uk' ? 'Дощ' : 'Rain';
  if (SNOW_CODES.has(code)) return lang === 'uk' ? 'Сніг' : 'Snow';
  if (code === 3) return lang === 'uk' ? 'Хмарно' : 'Cloudy';
  if (code === 2) return lang === 'uk' ? 'Мінлива хмарність' : 'Partly cloudy';
  return lang === 'uk' ? 'Ясно' : 'Clear';
}

async function buildNotifContent(lang: 'uk' | 'en'): Promise<{ title: string; body: string }> {
  const cityData = await getPrimaryCity();
  if (!cityData) {
    return {
      title: 'Хмаринка',
      body: lang === 'uk' ? 'Прогноз на сьогодні' : "Today's forecast",
    };
  }
  try {
    const cityName = cityData.label.split(',')[0];
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${cityData.lat}&longitude=${cityData.lon}&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`;
    const res = await fetch(url);
    if (!res.ok) throw new Error();
    const data = await res.json();
    const code: number = data.daily?.weather_code?.[0] ?? 0;
    const tempMax: number = data.daily?.temperature_2m_max?.[0] ?? 0;
    const tempMin: number = data.daily?.temperature_2m_min?.[0] ?? 0;
    const condition = conditionLabel(code, lang);
    return {
      title: cityName,
      body: lang === 'uk'
        ? `Очікується: ${condition}, ${tempMin.toFixed(0)}–${tempMax.toFixed(0)}°C`
        : `Expected: ${condition}, ${tempMin.toFixed(0)}–${tempMax.toFixed(0)}°C`,
    };
  } catch {
    return {
      title: cityData.label.split(',')[0],
      body: lang === 'uk' ? 'Прогноз на сьогодні' : "Today's forecast",
    };
  }
}

if (!IS_EXPO_GO) {
  try {
    notif()?.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
  } catch {}

  try {
    TaskManager.defineTask(TASK, async () => {
      try {
        const langRaw = await SecureStore.getItemAsync('app_lang');
        const lang = langRaw === 'en' ? 'en' : 'uk';
        const { title, body } = await buildNotifContent(lang);

        const N = notif();
        if (!N) return BackgroundFetch.BackgroundFetchResult.NoData;

        const hourRaw = await SecureStore.getItemAsync(NOTIF_HOUR_KEY);
        const minRaw = await SecureStore.getItemAsync(NOTIF_MIN_KEY);
        const hour = parseInt(hourRaw ?? '10');
        const minute = parseInt(minRaw ?? '0');

        const old = await SecureStore.getItemAsync(NOTIF_ID_KEY);
        if (old) { try { await N.cancelScheduledNotificationAsync(old); } catch {} }

        const id = await N.scheduleNotificationAsync({
          content: { title, body, sound: false },
          trigger: { type: N.SchedulableTriggerInputTypes.DAILY, hour, minute },
        });
        await SecureStore.setItemAsync(NOTIF_ID_KEY, id);

        return BackgroundFetch.BackgroundFetchResult.NewData;
      } catch {
        return BackgroundFetch.BackgroundFetchResult.Failed;
      }
    });
  } catch {}
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (IS_EXPO_GO) return false;
  try {
    const N = notif();
    if (!N) return false;
    const { status } = await N.requestPermissionsAsync();
    return status === 'granted';
  } catch {
    return false;
  }
}

export async function scheduleDailyNotification(hour = 10, minute = 0): Promise<void> {
  if (IS_EXPO_GO) return;
  try {
    const N = notif();
    if (!N) return;

    await SecureStore.setItemAsync(NOTIF_HOUR_KEY, String(hour));
    await SecureStore.setItemAsync(NOTIF_MIN_KEY, String(minute));

    const old = await SecureStore.getItemAsync(NOTIF_ID_KEY);
    if (old) { try { await N.cancelScheduledNotificationAsync(old); } catch {} }

    const langRaw = await SecureStore.getItemAsync('app_lang');
    const lang = langRaw === 'en' ? 'en' : 'uk';
    const { title, body } = await buildNotifContent(lang);

    const id = await N.scheduleNotificationAsync({
      content: { title, body, sound: false },
      trigger: { type: N.SchedulableTriggerInputTypes.DAILY, hour, minute },
    });
    await SecureStore.setItemAsync(NOTIF_ID_KEY, id);
  } catch {}
}

export async function cancelDailyNotification(): Promise<void> {
  if (IS_EXPO_GO) return;
  try {
    const id = await SecureStore.getItemAsync(NOTIF_ID_KEY);
    if (id) {
      try { await notif()?.cancelScheduledNotificationAsync(id); } catch {}
      await SecureStore.deleteItemAsync(NOTIF_ID_KEY);
    }
  } catch {}
}

export async function registerBackgroundFetch(): Promise<void> {
  if (IS_EXPO_GO) return;
  try {
    await BackgroundFetch.registerTaskAsync(TASK, {
      minimumInterval: 60 * 60 * 20,
      stopOnTerminate: false,
      startOnBoot: true,
    });
  } catch {}
}

export async function isNotificationsEnabled(): Promise<boolean> {
  if (IS_EXPO_GO) return false;
  try {
    const id = await SecureStore.getItemAsync(NOTIF_ID_KEY);
    return !!id;
  } catch {
    return false;
  }
}
