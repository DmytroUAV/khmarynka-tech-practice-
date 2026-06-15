import { WeatherData } from '../services/types';

export interface AggregatedWeather {
  temp: number;
  humidity: number;
  wind: number;
  sources: WeatherData[];
}

export function aggregate(sources: WeatherData[]): AggregatedWeather {
  const avg = (key: keyof Pick<WeatherData, 'temp' | 'humidity' | 'wind'>) =>
    sources.reduce((sum, s) => sum + s[key], 0) / sources.length;

  return {
    temp: avg('temp'),
    humidity: avg('humidity'),
    wind: avg('wind'),
    sources,
  };
}

export function getBestSource(sources: WeatherData[], avgTemp: number): WeatherData {
  return sources.reduce((best, s) =>
    Math.abs(s.temp - avgTemp) < Math.abs(best.temp - avgTemp) ? s : best
  );
}

export function getWorstSource(sources: WeatherData[], avgTemp: number): WeatherData {
  return sources.reduce((worst, s) =>
    Math.abs(s.temp - avgTemp) > Math.abs(worst.temp - avgTemp) ? s : worst
  );
}

export function maxDeviation(sources: WeatherData[], avgTemp: number): number {
  return Math.max(...sources.map(s => Math.abs(s.temp - avgTemp)));
}
