const WMO_ICONS: Record<number, string> = {
  0: '☀️', 1: '🌤', 2: '⛅', 3: '☁️',
  45: '🌫', 48: '🌫',
  51: '🌦', 53: '🌦', 55: '🌧',
  61: '🌧', 63: '🌧', 65: '🌧',
  71: '🌨', 73: '❄️', 75: '❄️',
  80: '🌦', 81: '🌧', 82: '⛈',
  95: '⛈', 96: '⛈', 99: '⛈',
};

export function wmoIcon(code: number): string {
  return WMO_ICONS[code] ?? '🌡';
}

export function descIcon(desc?: string): string {
  if (!desc) return '';
  const d = desc.toLowerCase();
  if (/thunderstorm|гроза/.test(d)) return '⛈';
  if (/shower|злива/.test(d)) return '🌦';
  if (/drizzle|мряка/.test(d)) return '🌦';
  if (/blizzard|завірюха/.test(d)) return '🌨';
  if (/snow|сніг/.test(d)) return '❄️';
  if (/sleet|мокрий/.test(d)) return '🌨';
  if (/fog|mist|туман/.test(d)) return '🌫';
  if (/rain|дощ/.test(d)) return '🌧';
  if (/overcast|похмуро/.test(d)) return '☁️';
  if (/мінлива хмарність|partly cloudy|broken clouds/.test(d)) return '⛅';
  if (/переважно ясно|mostly clear|few clouds|scattered/.test(d)) return '🌤';
  if (/cloudy|хмарн/.test(d)) return '☁️';
  if (/clear|sunny|ясно|сонячно/.test(d)) return '☀️';
  return '';
}
