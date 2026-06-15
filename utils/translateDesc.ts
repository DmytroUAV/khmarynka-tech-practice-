import { Lang } from './i18n';

const WMO_UK: Record<number, string> = {
  0: 'Ясно', 1: 'Переважно ясно', 2: 'Мінлива хмарність', 3: 'Похмуро',
  45: 'Туман', 48: 'Туман з інеєм',
  51: 'Мряка слабка', 53: 'Мряка помірна', 55: 'Мряка сильна',
  61: 'Дощ слабкий', 63: 'Дощ помірний', 65: 'Дощ сильний',
  71: 'Сніг слабкий', 73: 'Сніг помірний', 75: 'Сніг сильний',
  80: 'Злива слабка', 81: 'Злива помірна', 82: 'Злива сильна',
  95: 'Гроза', 96: 'Гроза з градом', 99: 'Гроза з сильним градом',
};

const WMO_EN: Record<number, string> = {
  0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Freezing fog',
  51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle',
  61: 'Light rain', 63: 'Moderate rain', 65: 'Heavy rain',
  71: 'Light snow', 73: 'Moderate snow', 75: 'Heavy snow',
  80: 'Light showers', 81: 'Showers', 82: 'Heavy showers',
  95: 'Thunderstorm', 96: 'Thunderstorm with hail', 99: 'Thunderstorm with heavy hail',
};

const EN_TO_UK: Array<[RegExp, string]> = [
  [/blizzard/i, 'Завірюха'],
  [/thunderstorm.{0,20}heavy.{0,10}hail/i, 'Гроза з сильним градом'],
  [/thunderstorm.{0,20}hail/i, 'Гроза з градом'],
  [/thunderstorm|thunder/i, 'Гроза'],
  [/freezing.{0,10}fog/i, 'Туман з інеєм'],
  [/heavy.{0,20}rain|rain.{0,20}heavy/i, 'Дощ сильний'],
  [/moderate.{0,20}rain|rain.{0,20}moderate/i, 'Дощ помірний'],
  [/light.{0,20}rain|rain.{0,20}light|patchy.{0,20}rain/i, 'Дощ слабкий'],
  [/freezing.{0,10}rain|ice pellets/i, 'Крижаний дощ'],
  [/heavy.{0,20}snow|snow.{0,20}heavy/i, 'Сніг сильний'],
  [/moderate.{0,20}snow|snow.{0,20}moderate/i, 'Сніг помірний'],
  [/light.{0,20}snow|snow.{0,20}light|patchy.{0,20}snow/i, 'Сніг слабкий'],
  [/sleet/i, 'Мокрий сніг'],
  [/heavy.{0,20}shower|shower.{0,20}heavy/i, 'Злива сильна'],
  [/light.{0,20}shower|shower.{0,20}light/i, 'Злива слабка'],
  [/shower/i, 'Злива'],
  [/heavy.{0,20}drizzle|drizzle.{0,20}heavy/i, 'Мряка сильна'],
  [/light.{0,20}drizzle|drizzle.{0,20}light/i, 'Мряка слабка'],
  [/drizzle/i, 'Мряка'],
  [/fog|mist|haze/i, 'Туман'],
  [/overcast/i, 'Похмуро'],
  [/partial.{0,10}cloud|partly.{0,10}cloud|broken.{0,10}cloud|scattered.{0,10}cloud/i, 'Мінлива хмарність'],
  [/mostly.{0,10}cloud|cloud.{0,10}mostly/i, 'Переважно хмарно'],
  [/few.{0,10}cloud/i, 'Переважно ясно'],
  [/mainly.{0,10}clear|mostly.{0,10}clear/i, 'Переважно ясно'],
  [/cloudy/i, 'Хмарно'],
  [/clear|sunny/i, 'Ясно'],
  [/rain/i, 'Дощ'],
  [/snow/i, 'Сніг'],
];

const UK_TO_EN: Array<[RegExp, string]> = [
  [/завірюха/i, 'Blizzard'],
  [/гроза з сильним градом/i, 'Thunderstorm with heavy hail'],
  [/гроза з градом/i, 'Thunderstorm with hail'],
  [/гроза/i, 'Thunderstorm'],
  [/злива сильна/i, 'Heavy showers'],
  [/злива помірна/i, 'Showers'],
  [/злива слабка/i, 'Light showers'],
  [/злива/i, 'Showers'],
  [/дощ сильний/i, 'Heavy rain'],
  [/дощ помірний/i, 'Moderate rain'],
  [/дощ слабкий/i, 'Light rain'],
  [/дощ/i, 'Rain'],
  [/сніг сильний/i, 'Heavy snow'],
  [/сніг помірний/i, 'Moderate snow'],
  [/сніг слабкий/i, 'Light snow'],
  [/мокрий сніг/i, 'Sleet'],
  [/сніг/i, 'Snow'],
  [/мряка сильна/i, 'Heavy drizzle'],
  [/мряка помірна/i, 'Drizzle'],
  [/мряка слабка/i, 'Light drizzle'],
  [/мряка/i, 'Drizzle'],
  [/туман з інеєм/i, 'Freezing fog'],
  [/туман/i, 'Fog'],
  [/похмуро/i, 'Overcast'],
  [/переважно хмарно/i, 'Mostly cloudy'],
  [/мінлива хмарність/i, 'Partly cloudy'],
  [/переважно ясно/i, 'Mainly clear'],
  [/хмарно/i, 'Cloudy'],
  [/ясно|сонячно/i, 'Clear sky'],
];

export function wmoDesc(code: number, lang: Lang): string {
  return lang === 'en'
    ? (WMO_EN[code] ?? 'Unknown')
    : (WMO_UK[code] ?? 'Невідомо');
}

export function translateDesc(desc: string | undefined, lang: Lang): string {
  if (!desc) return '';
  const pairs = lang === 'uk' ? EN_TO_UK : UK_TO_EN;
  for (const [pattern, result] of pairs) {
    if (pattern.test(desc)) return result;
  }
  return desc;
}
