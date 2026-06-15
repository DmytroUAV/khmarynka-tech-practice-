export interface WeatherData {
  temp: number;
  humidity: number;
  wind: number;
  source: string;
  feelsLike?: number;
  pressure?: number;
  uvIndex?: number;
  description?: string;
  windDir?: number;
  visibility?: number;
  weatherCode?: number;
}
