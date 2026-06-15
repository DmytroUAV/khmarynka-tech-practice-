import { WeatherData } from './types';

export async function fetchMeteoblue(lat: number, lon: number): Promise<WeatherData> {
  const key = process.env.EXPO_PUBLIC_METEOBLUE_KEY;
  const res = await fetch(`https://my.meteoblue.com/packages/basic-1h?apikey=${key}&lat=${lat}&lon=${lon}&asl=50&format=json`);
  if (!res.ok) throw new Error('Meteoblue request failed');
  const d = await res.json();
  const h = d.data_1h;
  const times: string[] = h?.time ?? [];
  const utcOffset: number = d.metadata?.utc_timeoffset ?? 0;
  const localDate = new Date(Date.now() + utcOffset * 3600000);
  const pad = (n: number) => String(n).padStart(2, '0');
  const target = `${localDate.getUTCFullYear()}-${pad(localDate.getUTCMonth() + 1)}-${pad(localDate.getUTCDate())} ${pad(localDate.getUTCHours())}:00`;
  let i = times.indexOf(target);
  if (i < 0) i = 0;
  const temp = h?.temperature?.[i];
  const humidity = h?.relativehumidity?.[i];
  const windspeed = h?.windspeed?.[i];
  if (temp == null || humidity == null || windspeed == null) {
    throw new Error('Meteoblue: incomplete data');
  }
  return {
    temp: Number(temp),
    humidity: Number(humidity),
    wind: Number(windspeed) / 3.6,
    source: 'Meteoblue',
    feelsLike: h.felttemperature?.[i] != null ? Number(h.felttemperature[i]) : undefined,
    windDir: h.winddirection?.[i] != null ? Number(h.winddirection[i]) : undefined,
  };
}
