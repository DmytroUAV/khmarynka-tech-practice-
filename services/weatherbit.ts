import { WeatherData } from './types';

export async function fetchWeatherbit(lat: number, lon: number): Promise<WeatherData> {
  const key = process.env.EXPO_PUBLIC_WEATHERBIT_KEY;
  const res = await fetch(
    `https://api.weatherbit.io/v2.0/current?lat=${lat}&lon=${lon}&key=${key}`
  );
  if (!res.ok) throw new Error('Weatherbit request failed');
  const d = await res.json();
  const c = d.data?.[0];
  if (!c) throw new Error('Weatherbit: no data');
  return {
    temp: c.temp,
    humidity: c.rh ?? 0,
    wind: c.wind_spd ?? 0,
    source: 'Weatherbit',
    feelsLike: c.app_temp,
    pressure: c.pres,
    windDir: c.wind_dir,
    visibility: c.vis,
    description: c.weather?.description,
  };
}
