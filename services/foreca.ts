import { WeatherData } from './types';

const BASE = 'https://pfa.foreca.com';

export async function fetchForeca(lat: number, lon: number): Promise<WeatherData> {
  const token = process.env.EXPO_PUBLIC_FORECA_TOKEN;
  const res = await fetch(
    `${BASE}/api/v1/current/${lat},${lon}?lang=uk&units=metric`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) throw new Error(`Foreca request failed: ${res.status}`);
  const d = await res.json();
  const c = d.current;
  if (!c) throw new Error('Foreca: no current data');
  return {
    temp: c.temperature,
    humidity: c.relHumidity ?? 0,
    wind: c.windSpeed ?? 0,
    source: 'Foreca',
    feelsLike: c.feelsLikeTemp,
    windDir: c.windDir,
    pressure: c.pressure,
    visibility: c.visibility != null ? c.visibility / 1000 : undefined,
  };
}
