import { WeatherData } from './types';

export async function fetchWeatherAPI(lat: number, lon: number): Promise<WeatherData> {
  const key = process.env.EXPO_PUBLIC_WEATHERAPI_KEY;
  const res = await fetch(`https://api.weatherapi.com/v1/current.json?key=${key}&q=${lat},${lon}&aqi=no`);
  if (!res.ok) throw new Error('WeatherAPI request failed');
  const d = await res.json();
  return {
    temp: d.current.temp_c,
    humidity: d.current.humidity,
    wind: d.current.wind_kph / 3.6,
    source: 'WeatherAPI',
    feelsLike: d.current.feelslike_c,
    pressure: d.current.pressure_mb,
    uvIndex: d.current.uv,
    description: d.current.condition?.text,
    windDir: d.current.wind_degree,
    visibility: d.current.vis_km,
  };
}
