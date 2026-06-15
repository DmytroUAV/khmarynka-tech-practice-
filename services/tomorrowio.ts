import { WeatherData } from './types';

export async function fetchTomorrowIO(lat: number, lon: number): Promise<WeatherData> {
  const key = process.env.EXPO_PUBLIC_TOMORROWIO_KEY;
  const res = await fetch(`https://api.tomorrow.io/v4/weather/realtime?location=${lat},${lon}&apikey=${key}&units=metric`);
  if (!res.ok) throw new Error('Tomorrow.io request failed');
  const d = await res.json();
  const v = d.data.values;
  return {
    temp: v.temperature,
    humidity: v.humidity,
    wind: v.windSpeed,
    source: 'Tomorrow.io',
    feelsLike: v.temperatureApparent,
    pressure: v.pressureSurfaceLevel,
    uvIndex: v.uvIndex,
    windDir: v.windDirection,
    visibility: v.visibility,
  };
}
