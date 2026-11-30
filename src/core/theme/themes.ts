import type { Theme } from '../types.js';

export const THEMES: Theme[] = [
  {
    id: 'clean',
    name: 'Clean Business',
    fontId: 'clean',
    primaryColor: '#2563eb',
    secondaryColor: '#eff6ff',
    mutedColor: '#64748b',
    dangerColor: '#dc2626',
    backgroundColor: '#ffffff',
    strokeWidth: 2,
    isHandDrawn: false,
  },
  {
    id: 'napkin',
    name: 'Trapa Hand Drawn',
    fontId: 'sketch',
    primaryColor: '#2d2d2d',
    secondaryColor: '#f7f7f5',
    mutedColor: '#6b6b6b',
    dangerColor: '#c2410c',
    backgroundColor: '#ffffff',
    strokeWidth: 2.5,
    isHandDrawn: true,
  },
  {
    id: 'marker',
    name: 'Brush Marker',
    fontId: 'marker',
    primaryColor: '#374151',
    secondaryColor: '#f3f4f6',
    mutedColor: '#6b7280',
    dangerColor: '#b91c1c',
    backgroundColor: '#fffbeb',
    strokeWidth: 3,
    isHandDrawn: true,
  },
  {
    id: 'editorial',
    name: 'Editorial',
    fontId: 'serif',
    primaryColor: '#1f2937',
    secondaryColor: '#f5f5f4',
    mutedColor: '#6b7280',
    dangerColor: '#b91c1c',
    backgroundColor: '#ffffff',
    strokeWidth: 2,
    isHandDrawn: false,
  },
];

export const DEFAULT_THEME_ID = 'clean';

export function findTheme(id: string): Theme | undefined {
  return THEMES.find((t) => t.id === id);
}

export function resolveTheme(id: string): Theme {
  const theme = findTheme(id);
  if (!theme) {
    throw new Error(`Unknown theme: ${id}. Available: ${THEMES.map((t) => t.id).join(', ')}`);
  }
  return theme;
}
