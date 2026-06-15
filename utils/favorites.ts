import * as SecureStore from 'expo-secure-store';

export interface SavedCity {
  label: string;
  lat: number;
  lon: number;
}

const FAV_KEY = 'fav_cities_v2';
const LAST_KEY = 'last_city_v2';
const PRIMARY_KEY = 'primary_city_v1';

export async function getFavorites(): Promise<SavedCity[]> {
  const raw = await SecureStore.getItemAsync(FAV_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function addFavorite(city: SavedCity): Promise<SavedCity[]> {
  const list = await getFavorites();
  if (list.some(f => Math.abs(f.lat - city.lat) < 0.01 && Math.abs(f.lon - city.lon) < 0.01)) return list;
  const updated = [...list, city];
  await SecureStore.setItemAsync(FAV_KEY, JSON.stringify(updated));
  return updated;
}

export async function removeFavorite(lat: number, lon: number): Promise<SavedCity[]> {
  const list = await getFavorites();
  const updated = list.filter(
    f => !(Math.abs(f.lat - lat) < 0.01 && Math.abs(f.lon - lon) < 0.01)
  );
  await SecureStore.setItemAsync(FAV_KEY, JSON.stringify(updated));
  const primary = await getPrimaryCity();
  if (primary && Math.abs(primary.lat - lat) < 0.01 && Math.abs(primary.lon - lon) < 0.01) {
    await SecureStore.deleteItemAsync(PRIMARY_KEY);
  }
  return updated;
}

export async function saveLastCity(city: SavedCity): Promise<void> {
  await SecureStore.setItemAsync(LAST_KEY, JSON.stringify(city));
}

export async function getLastCity(): Promise<SavedCity | null> {
  const raw = await SecureStore.getItemAsync(LAST_KEY);
  return raw ? JSON.parse(raw) : null;
}

export async function getPrimaryCity(): Promise<SavedCity | null> {
  const raw = await SecureStore.getItemAsync(PRIMARY_KEY);
  if (raw) return JSON.parse(raw);
  return getLastCity();
}

export async function setPrimaryCity(city: SavedCity): Promise<void> {
  await SecureStore.setItemAsync(PRIMARY_KEY, JSON.stringify(city));
}

export async function clearPrimaryCity(): Promise<void> {
  await SecureStore.deleteItemAsync(PRIMARY_KEY);
}
