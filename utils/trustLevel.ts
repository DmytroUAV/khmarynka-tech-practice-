export type TrustLevel = 'high' | 'medium' | 'low';

export interface Trust {
  level: TrustLevel;
  label: string;
  color: string;
  warning: string | null;
}

export function getTrustLevel(temps: number[]): Trust {
  if (temps.length < 2) {
    return { level: 'medium', label: 'Середня довіра', color: '#eab308', warning: null };
  }

  const mean = temps.reduce((a, b) => a + b, 0) / temps.length;
  const stdDev = Math.sqrt(
    temps.reduce((sum, t) => sum + (t - mean) ** 2, 0) / temps.length
  );
  const range = Math.max(...temps) - Math.min(...temps);
  const warning = range > 3 ? `Розбіжність між джерелами: ${range.toFixed(1)}°C` : null;

  if (stdDev <= 1.0) {
    return { level: 'high', label: 'Висока довіра', color: '#22c55e', warning: null };
  }
  if (stdDev <= 2.8) {
    return { level: 'medium', label: 'Середня довіра', color: '#eab308', warning };
  }
  return {
    level: 'low',
    label: 'Низька довіра',
    color: '#ef4444',
    warning: warning ?? `Розбіжність: ${range.toFixed(1)}°C`,
  };
}
