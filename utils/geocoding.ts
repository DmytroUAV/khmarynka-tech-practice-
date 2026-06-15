export interface Coords {
  lat: number;
  lon: number;
  name: string;
}

export interface CityResult {
  lat: number;
  lon: number;
  name: string;
  country: string;
  admin1?: string;
  admin2?: string;
  countryCode?: string;
}

export async function reverseGeocode(lat: number, lon: number, lang: string = 'uk'): Promise<string> {
  const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=${lang}`;
  const res = await fetch(url, { headers: { 'User-Agent': 'Hmarka/1.0' } });
  if (!res.ok) return '';
  const data = await res.json();
  const city = data.address?.city || data.address?.town || data.address?.village || data.address?.county || '';
  const country = data.address?.country || '';
  return [city, country].filter(Boolean).join(', ');
}

export async function geocode(city: string, lang: string = 'uk'): Promise<Coords> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=${lang}&format=json`;
  const res = await fetch(url);
  const data = await res.json();
  if (!data.results?.length) throw new Error(`Місто не знайдено: ${city}`);
  const { latitude, longitude, name } = data.results[0];
  return { lat: latitude, lon: longitude, name };
}

export async function searchCities(query: string, lang: string = 'uk'): Promise<CityResult[]> {
  if (query.trim().length < 2) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=10&language=${lang}&format=json`;
  const res = await fetch(url);
  const data = await res.json();
  if (!data.results?.length) return [];
  const results: CityResult[] = data.results.map((r: any) => ({
    lat: r.latitude,
    lon: r.longitude,
    name: r.name,
    country: r.country ?? '',
    admin1: r.admin1,
    admin2: r.admin2,
    countryCode: r.country_code,
  }));
  return results
    .sort((a, b) => {
      if (a.countryCode === 'UA' && b.countryCode !== 'UA') return -1;
      if (a.countryCode !== 'UA' && b.countryCode === 'UA') return 1;
      return 0;
    })
    .slice(0, 5);
}
