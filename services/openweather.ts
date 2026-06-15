import { WeatherData } from './types';

export async function fetchOpenWeather(lat: number, lon: number): Promise<WeatherData> {
  const key = process.env.EXPO_PUBLIC_OPENWEATHER_KEY;
  const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${key}&units=metric`);
  if (!res.ok) throw new Error('OpenWeather request failed');
  const d = await res.json();
  return {
    temp: d.main.temp,
    humidity: d.main.humidity,
    wind: d.wind.speed,
    source: 'OpenWeatherMap',
    feelsLike: d.main.feels_like,
    pressure: d.main.pressure,
    description: d.weather?.[0]?.description,
    windDir: d.wind.deg,
    visibility: d.visibility != null ? d.visibility / 1000 : undefined,
  };
}
