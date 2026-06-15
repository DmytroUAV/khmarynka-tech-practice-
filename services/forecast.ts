export interface DailyForecast {
  date: string;
  tempMax: number;
  tempMin: number;
  windMax: number;
  uvIndex: number;
  description: string;
  weatherCode: number;
}

export interface ForecastResult {
  tomorrow: DailyForecast;
  week: DailyForecast[];
}

const WMO: Record<number, string> = {
  0: 'Ясно', 1: 'Переважно ясно', 2: 'Мінлива хмарність', 3: 'Похмуро',
  45: 'Туман', 48: 'Туман з інеєм',
  51: 'Мряка слабка', 53: 'Мряка', 55: 'Мряка сильна',
  61: 'Дощ слабкий', 63: 'Дощ', 65: 'Дощ сильний',
  71: 'Сніг слабкий', 73: 'Сніг', 75: 'Сніг сильний',
  80: 'Злива слабка', 81: 'Злива', 82: 'Злива сильна',
  95: 'Гроза', 96: 'Гроза з градом', 99: 'Гроза із сильним градом',
};

const DAYS_UK = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

export async function fetchForecast(lat: number, lon: number): Promise<ForecastResult> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,wind_speed_10m_max,uv_index_max,weather_code&timezone=auto&forecast_days=8`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Forecast request failed');
  const d = await res.json();
  const daily = d.daily;

  const parse = (i: number): DailyForecast => {
    const dateObj = new Date(daily.time[i]);
    const label = `${DAYS_UK[dateObj.getDay()]} ${dateObj.getDate()}.${String(dateObj.getMonth() + 1).padStart(2, '0')}`;
    return {
      date: label,
      tempMax: daily.temperature_2m_max[i],
      tempMin: daily.temperature_2m_min[i],
      windMax: daily.wind_speed_10m_max[i],
      uvIndex: daily.uv_index_max[i],
      description: WMO[daily.weather_code[i]] ?? 'Невідомо',
      weatherCode: daily.weather_code[i],
    };
  };

  return {
    tomorrow: parse(1),
    week: Array.from({ length: 7 }, (_, i) => parse(i + 1)),
  };
}
