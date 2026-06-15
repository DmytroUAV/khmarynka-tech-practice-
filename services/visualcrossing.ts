import { WeatherData } from './types';

export async function fetchVisualCrossing(lat: number, lon: number): Promise<WeatherData> {
  const key = process.env.EXPO_PUBLIC_VISUALCROSSING_KEY;
  const res = await fetch(`https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${lat},${lon}/today?unitGroup=metric&include=current&key=${key}&contentType=json`);
  if (!res.ok) throw new Error('Visual Crossing request failed');
  const d = await res.json();
  const c = d.currentConditions;
  const temp = c?.temp;
  const humidity = c?.humidity;
  if (temp == null || humidity == null) throw new Error('Visual Crossing: incomplete data');
  return {
    temp: Number(temp),
    humidity: Number(humidity),
    wind: Number(c.windspeed ?? 0) / 3.6,
    source: 'Visual Crossing',
    feelsLike: c.feelslike != null ? Number(c.feelslike) : undefined,
    pressure: c.pressure != null ? Number(c.pressure) : undefined,
    uvIndex: c.uvindex != null ? Number(c.uvindex) : undefined,
    description: c.conditions,
    windDir: c.winddir != null ? Number(c.winddir) : undefined,
    visibility: c.visibility != null ? Number(c.visibility) : undefined,
  };
}
