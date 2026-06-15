export type ThemeMode = 'dark' | 'midnight' | 'light' | 'ocean' | 'sunset' | 'forest' | 'auto';
export type FontScale = 'small' | 'normal' | 'large' | 'xlarge';

export interface AppTheme {
  mode: Exclude<ThemeMode, 'auto'>;
  bg: string;
  bgGrad: readonly [string, string, string];
  surface: string;
  surfaceAndroid: string;
  surfaceBorder: string;
  text: string;
  textSec: string;
  textMuted: string;
  primary: string;
  primaryText: string;
  glassIntensity: number;
  glassTint: 'dark' | 'light' | 'default';
  statusBar: 'light-content' | 'dark-content';
}

const DARK: AppTheme = {
  mode: 'dark',
  bg: '#131313',
  bgGrad: ['#131313', '#1c1c1c', '#131313'],
  surface: 'rgba(255,255,255,0.08)',
  surfaceAndroid: 'rgba(30,30,30,0.98)',
  surfaceBorder: 'rgba(255,255,255,0.15)',
  text: '#f5f5f5',
  textSec: '#a0a0a0',
  textMuted: '#666666',
  primary: '#60a5fa',
  primaryText: '#fff',
  glassIntensity: 22,
  glassTint: 'dark',
  statusBar: 'light-content',
};

const MIDNIGHT: AppTheme = {
  mode: 'midnight',
  bg: '#000000',
  bgGrad: ['#000000', '#080808', '#000000'],
  surface: 'rgba(255,255,255,0.05)',
  surfaceAndroid: 'rgba(12,12,12,0.98)',
  surfaceBorder: 'rgba(255,255,255,0.09)',
  text: '#f0f0f0',
  textSec: '#707070',
  textMuted: '#333333',
  primary: '#7c9eff',
  primaryText: '#fff',
  glassIntensity: 12,
  glassTint: 'dark',
  statusBar: 'light-content',
};

const LIGHT: AppTheme = {
  mode: 'light',
  bg: '#e8f2ff',
  bgGrad: ['#dceeff', '#edf5ff', '#f5faff'],
  surface: 'rgba(255,255,255,0.75)',
  surfaceAndroid: 'rgba(240,248,255,0.96)',
  surfaceBorder: 'rgba(160,200,255,0.60)',
  text: '#0d1b2e',
  textSec: '#2c4870',
  textMuted: '#6b8ab0',
  primary: '#2563eb',
  primaryText: '#fff',
  glassIntensity: 50,
  glassTint: 'light',
  statusBar: 'dark-content',
};

const OCEAN: AppTheme = {
  mode: 'ocean',
  bg: '#021b25',
  bgGrad: ['#021b25', '#053040', '#021b25'],
  surface: 'rgba(0,200,230,0.07)',
  surfaceAndroid: 'rgba(2,28,40,0.96)',
  surfaceBorder: 'rgba(0,200,230,0.18)',
  text: '#d0f4fc',
  textSec: '#4ec9e0',
  textMuted: '#1a5060',
  primary: '#00c8e6',
  primaryText: '#000',
  glassIntensity: 20,
  glassTint: 'dark',
  statusBar: 'light-content',
};

const SUNSET: AppTheme = {
  mode: 'sunset',
  bg: '#160818',
  bgGrad: ['#160818', '#280d28', '#0e0510'],
  surface: 'rgba(255,80,120,0.07)',
  surfaceAndroid: 'rgba(22,8,24,0.97)',
  surfaceBorder: 'rgba(255,80,120,0.18)',
  text: '#ffe0f0',
  textSec: '#d460a0',
  textMuted: '#6b2050',
  primary: '#ff4d8a',
  primaryText: '#fff',
  glassIntensity: 18,
  glassTint: 'dark',
  statusBar: 'light-content',
};

const FOREST: AppTheme = {
  mode: 'forest',
  bg: '#061410',
  bgGrad: ['#061410', '#0d2418', '#061410'],
  surface: 'rgba(34,197,94,0.07)',
  surfaceAndroid: 'rgba(6,20,16,0.97)',
  surfaceBorder: 'rgba(34,197,94,0.18)',
  text: '#d4fae8',
  textSec: '#3ec97a',
  textMuted: '#144d30',
  primary: '#22c55e',
  primaryText: '#fff',
  glassIntensity: 18,
  glassTint: 'dark',
  statusBar: 'light-content',
};

export const THEMES: Record<Exclude<ThemeMode, 'auto'>, AppTheme> = {
  dark: DARK,
  midnight: MIDNIGHT,
  light: LIGHT,
  ocean: OCEAN,
  sunset: SUNSET,
  forest: FOREST,
};

export const FONT_SCALES: Record<FontScale, number> = {
  small: 0.87,
  normal: 1.0,
  large: 1.14,
  xlarge: 1.30,
};

export function fs(base: number, scale: number): number {
  return Math.round(base * scale);
}
