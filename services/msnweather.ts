import { WeatherData } from './types';

const locationCache: Record<string, string> = {};

function attr(xml: string, name: string): string | null {
  const m = xml.match(new RegExp(`\\b${name}="([^"]*)"`, 'i'));
  return m ? m[1] : null;
}

export async function fetchMSNWeather(lat: number, lon: number): Promise<WeatherData> {
  const cacheKey = `${lat.toFixed(2)}_${lon.toFixed(2)}`;

  let locationCode = locationCache[cacheKey];

  if (!locationCode) {
    const searchRes = await fetch(
      `https://api.weather.msn.com/data.aspx?culture=uk-UA&weadegreetype=C&src=outlook&outputview=search&weasearchstr=${lat},${lon}`,
      { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; WeatherAggregator/1.0)' } }
    );
    const searchXml = await searchRes.text();
    const code = attr(searchXml, 'weatherlocationcode');
    if (!code) throw new Error('MSN Weather: location not found');
    locationCache[cacheKey] = code;
    locationCode = code;
  }

  const res = await fetch(
    `https://api.weather.msn.com/data.aspx?culture=uk-UA&weadegreetype=C&src=outlook&outputview=full&wealocations=${encodeURIComponent(locationCode)}`,
    { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; WeatherAggregator/1.0)' } }
  );
  if (!res.ok) throw new Error(`MSN Weather: HTTP ${res.status}`);
  const xml = await res.text();

  const currentMatch = xml.match(/<current\s[^>]*/i);
  if (!currentMatch) throw new Error('MSN Weather: no current element');
  const el = currentMatch[0];

  const temp = parseFloat(attr(el, 'temperature') ?? '');
  const humidity = parseFloat(attr(el, 'humidity') ?? '');
  const windKph = parseFloat(attr(el, 'windspeed') ?? '');
  const feelsLike = parseFloat(attr(el, 'feelslike') ?? '');
  const skytext = attr(el, 'skytext') ?? undefined;

  if (isNaN(temp)) throw new Error('MSN Weather: invalid temperature data');

  return {
    temp,
    humidity: isNaN(humidity) ? 0 : humidity,
    wind: isNaN(windKph) ? 0 : windKph / 3.6,
    source: 'MSN Weather',
    feelsLike: isNaN(feelsLike) ? undefined : feelsLike,
    description: skytext,
  };
}
