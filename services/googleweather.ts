import { WeatherData } from './types';

export async function fetchGoogleWeather(lat: number, lon: number): Promise<WeatherData> {
  const key = process.env.EXPO_PUBLIC_GOOGLE_KEY;
  const res = await fetch(`https://weather.googleapis.com/v1/currentConditions:lookup?key=${key}&location.latitude=${lat}&location.longitude=${lon}`);
  if (!res.ok) throw new Error('Google Weather request failed');
  const d = await res.json();
  const temp = d.temperature?.degrees;
  const humidity = d.humidity;
  const windKph = d.wind?.speed?.value;
  if (temp == null || humidity == null || windKph == null) {
    throw new Error('Google Weather: incomplete data');
  }
  return {
    temp: Number(temp),
    humidity: Number(humidity),
    wind: Number(windKph) / 3.6,
    source: 'Google Weather',
    feelsLike: d.feelsLikeTemperature?.degrees != null ? Number(d.feelsLikeTemperature.degrees) : undefined,
    uvIndex: d.uvIndex != null ? Number(d.uvIndex) : undefined,
    description: d.weatherCondition?.description?.text ?? d.weatherCondition?.type,
    windDir: d.wind?.direction?.degrees != null ? Number(d.wind.direction.degrees) : undefined,
  };
}
