export function simplifyCity(label: string): string {
  const parts = label.split(',').map(p => p.trim()).filter(Boolean);
  if (parts.length <= 2) return label;
  return `${parts[0]}, ${parts[parts.length - 1]}`;
}
