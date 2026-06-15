import { WeatherData } from './types';

const WMO: Record<number, string> = {
  0: 'Ясно', 1: 'Переважно ясно', 2: 'Мінлива хмарність', 3: 'Похмуро',
  45: 'Туман', 48: 'Туман з інеєм',
  51: 'Мряка слабка', 53: 'Мряка помірна', 55: 'Мряка сильна',
  61: 'Дощ слабкий', 63: 'Дощ помірний', 65: 'Дощ сильний',
  71: 'Сніг слабкий', 73: 'Сніг помірний', 75: 'Сніг сильний',
  80: 'Злива слабка', 81: 'Злива помірна', 82: 'Злива сильна',
  95: 'Гроза', 96: 'Гроза з градом', 99: 'Гроза з сильним градом',
};

export async function fetchOpenMeteo(lat: number, lon: number): Promise<WeatherData> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&timezone=auto&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,cloud_cover,wind_speed_10m,wind_direction_10m,pressure_msl,uv_index,visibility,weather_code`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Open-Meteo request failed');
  const d = await res.json();
  const c = d.current;
  return {
    temp: c.temperature_2m,
    humidity: c.relative_humidity_2m,
    wind: c.wind_speed_10m,
    source: 'Open-Meteo',
    feelsLike: c.apparent_temperature,
    pressure: c.pressure_msl,
    uvIndex: c.uv_index,
    windDir: c.wind_direction_10m,
    visibility: c.visibility != null ? c.visibility / 1000 : undefined,
    description: WMO[c.weather_code] ?? undefined,
    weatherCode: c.weather_code,
  };
}
