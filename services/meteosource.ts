import { WeatherData } from './types';

export async function fetchMeteosource(lat: number, lon: number): Promise<WeatherData> {
  const key = process.env.EXPO_PUBLIC_METEOSOURCE_KEY;
  const res = await fetch(
    `https://www.meteosource.com/api/v1/free/point?lat=${lat}&lon=${lon}&sections=current&units=metric&language=en&key=${key}`
  );
  if (!res.ok) throw new Error('Meteosource request failed');
  const d = await res.json();
  const c = d.current;
  return {
    temp: c.temperature,
    humidity: c.humidity ?? 0,
    wind: c.wind?.speed ?? 0,
    source: 'Meteosource',
    feelsLike: c.feels_like,
    windDir: c.wind?.angle,
    description: c.summary,
  };
}
