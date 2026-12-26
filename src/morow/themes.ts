import type { ApiBaseTheme, ApiThemeSettings } from '../api/types';
import type { ThemeKey } from '../types';
import type { MorowCustomTheme, MorowSettings } from './settings';
import type { ThemePalette } from '../util/theme';

import { buildThemePalette } from '../util/theme';
import { DEFAULT_MOROW_THEME_ID } from './settings';

export type MorowThemePreset = {
  id: string;
  name: string;
  nameRu?: string;
  accent: string;
  isDark?: boolean;
  isAmoled?: boolean;
  backgroundColor?: string;
  surfaceColor?: string;
  bubbleOutgoingColor?: string;
  bubbleIncomingColor?: string;
  textPrimaryColor?: string;
  textSecondaryColor?: string;
  glassTintColor?: string;
  glassBorderColor?: string;
  bubbleCornerRadius?: number;
  lightBaseTheme?: ApiBaseTheme;
  darkBaseTheme?: ApiBaseTheme;
};

export const MOROW_THEME_PRESETS: MorowThemePreset[] = [
  // Android morowGram (MorowThemePresets.kt) 1-to-1 presets
  {
    id: 'morow_light',
    name: 'Morow Light',
    nameRu: 'Morow Светлая',
    isDark: false,
    accent: '#0EA5E9',
    backgroundColor: '#F1F5F9',
    surfaceColor: '#FFFFFF',
    bubbleOutgoingColor: '#E0F2FE',
    bubbleIncomingColor: '#FFFFFF',
    textPrimaryColor: '#0F172A',
    textSecondaryColor: '#64748B',
    glassTintColor: '#AAFFFFFF',
    glassBorderColor: '#330EA5E9',
  },
  {
    id: 'morow_dark',
    name: 'Morow Dark',
    nameRu: 'Morow Тёмная',
    isDark: true,
    accent: '#38BDF8',
    backgroundColor: '#0B1120',
    surfaceColor: '#111827',
    bubbleOutgoingColor: '#0C4A6E',
    bubbleIncomingColor: '#1E293B',
    textPrimaryColor: '#F8FAFC',
    textSecondaryColor: '#94A3B8',
    glassTintColor: '#990F172A',
    glassBorderColor: '#3338BDF8',
  },
  {
    id: 'amoled_black',
    name: 'AMOLED True Black',
    nameRu: 'AMOLED Чёрная',
    isDark: true,
    isAmoled: true,
    accent: '#38BDF8',
    backgroundColor: '#000000',
    surfaceColor: '#000000',
    bubbleOutgoingColor: '#0A2540',
    bubbleIncomingColor: '#111111',
    textPrimaryColor: '#FFFFFF',
    textSecondaryColor: '#8E8E93',
    glassTintColor: '#B0000000',
    glassBorderColor: '#2AFFFFFF',
  },
  {
    id: 'pastel_mint',
    name: 'Pastel Mint',
    nameRu: 'Пастельная Мята',
    isDark: false,
    accent: '#10B981',
    backgroundColor: '#ECFDF5',
    surfaceColor: '#FFFFFF',
    bubbleOutgoingColor: '#D1FAE5',
    bubbleIncomingColor: '#FFFFFF',
    textPrimaryColor: '#064E3B',
    textSecondaryColor: '#047857',
    glassTintColor: '#AAF0FDFA',
    glassBorderColor: '#3310B981',
  },
  {
    id: 'pastel_lavender',
    name: 'Pastel Lavender',
    nameRu: 'Пастельная Лаванда',
    isDark: false,
    accent: '#8B5CF6',
    backgroundColor: '#F5F3FF',
    surfaceColor: '#FFFFFF',
    bubbleOutgoingColor: '#EDE9FE',
    bubbleIncomingColor: '#FFFFFF',
    textPrimaryColor: '#2E1065',
    textSecondaryColor: '#6D28D9',
    glassTintColor: '#AAF5F3FF',
    glassBorderColor: '#338B5CF6',
  },
  {
    id: 'high_contrast',
    name: 'High Contrast',
    nameRu: 'Высокий контраст',
    isDark: true,
    isAmoled: true,
    accent: '#FACC15',
    backgroundColor: '#000000',
    surfaceColor: '#09090B',
    bubbleOutgoingColor: '#1E3A8A',
    bubbleIncomingColor: '#18181B',
    textPrimaryColor: '#FFFFFF',
    textSecondaryColor: '#E4E4E7',
    bubbleCornerRadius: 12,
    glassTintColor: '#CC000000',
    glassBorderColor: '#88FACC15',
  },
  {
    id: 'ocean_glass',
    name: 'Ocean Glass',
    nameRu: 'Океанское стекло',
    isDark: true,
    accent: '#22D3EE',
    backgroundColor: '#082F49',
    surfaceColor: '#0C4A6E',
    bubbleOutgoingColor: '#0284C7',
    bubbleIncomingColor: '#0F3D5E',
    textPrimaryColor: '#F0F9FF',
    textSecondaryColor: '#BAE6FD',
    bubbleCornerRadius: 20,
    glassTintColor: '#77082F49',
    glassBorderColor: '#5522D3EE',
  },
  {
    id: 'midnight_gold',
    name: 'Midnight Gold',
    nameRu: 'Полуночное золото',
    isDark: true,
    isAmoled: true,
    accent: '#F59E0B',
    backgroundColor: '#000000',
    surfaceColor: '#12100C',
    bubbleOutgoingColor: '#451A03',
    bubbleIncomingColor: '#1C1917',
    textPrimaryColor: '#FEF3C7',
    textSecondaryColor: '#D6D3D1',
    glassTintColor: '#AA0C0A09',
    glassBorderColor: '#44F59E0B',
  },
  {
    id: 'secret_neon',
    name: 'Neon Hyper-Glass',
    nameRu: 'Neon Hyper-Glass (Секретная)',
    isDark: true,
    isAmoled: true,
    accent: '#F472B6',
    backgroundColor: '#05010A',
    surfaceColor: '#0F041E',
    bubbleOutgoingColor: '#4C1D95',
    bubbleIncomingColor: '#1E1B4B',
    textPrimaryColor: '#FDF4FF',
    textSecondaryColor: '#C4B5FD',
    bubbleCornerRadius: 22,
    glassTintColor: '#770F041E',
    glassBorderColor: '#66F472B6',
  },
  // Legacy desktop presets preserved for compatibility
  { id: 'morow-blue', name: 'Morow Ocean', accent: '#3D6BE0' },
  { id: 'morow-violet', name: 'Morow Violet', accent: '#8774E1' },
  { id: 'morow-green', name: 'Morow Forest', accent: '#2EAD6B' },
  { id: 'morow-orange', name: 'Morow Sunset', accent: '#E8890C' },
  { id: 'morow-pink', name: 'Morow Blossom', accent: '#E56B9C' },
  { id: 'morow-red', name: 'Morow Ruby', accent: '#D95555' },
  { id: 'morow-teal', name: 'Morow Lagoon', accent: '#0FA3A3' },
  { id: 'morow-indigo', name: 'Morow Indigo', accent: '#5B5FEF' },
  { id: 'morow-gold', name: 'Morow Amber', accent: '#C9A227' },
  {
    id: 'morow-tinted',
    name: 'Morow Tinted',
    accent: '#7C5CFF',
    lightBaseTheme: 'tinted',
    darkBaseTheme: 'tinted',
  },
];

export function argbHexToCssRgba(hex: string): string {
  const clean = hex.trim().replace(/^#/, '');
  if (clean.length === 8) {
    const a = parseInt(clean.slice(0, 2), 16) / 255;
    const r = parseInt(clean.slice(2, 4), 16);
    const g = parseInt(clean.slice(4, 6), 16);
    const b = parseInt(clean.slice(6, 8), 16);
    return `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgb(${r}, ${g}, ${b})`;
  }
  return hex;
}

export function getMorowAndroidPreset(themeId: string): MorowThemePreset | undefined {
  const preset = MOROW_THEME_PRESETS.find((candidate) => candidate.id === themeId);
  if (!preset || !preset.backgroundColor) return undefined;
  return preset;
}

export function getMorowThemeById(id: string, customThemes: MorowCustomTheme[]) {
  if (id === DEFAULT_MOROW_THEME_ID) return undefined;
  const preset = MOROW_THEME_PRESETS.find((candidate) => candidate.id === id);
  if (preset) return preset;
  return customThemes.find((candidate) => candidate.id === id);
}

export function getMorowThemeName(morow: MorowSettings) {
  if (morow.themeId === DEFAULT_MOROW_THEME_ID) return 'morowGram Classic';
  return getMorowThemeById(morow.themeId, morow.customThemes)?.name || 'morowGram Classic';
}

export function buildMorowThemePalette(theme: ThemeKey, morow: MorowSettings): ThemePalette | undefined {
  if (morow.themeId === DEFAULT_MOROW_THEME_ID) return undefined;

  const preset = MOROW_THEME_PRESETS.find((candidate) => candidate.id === morow.themeId);
  const custom = morow.customThemes.find((candidate) => candidate.id === morow.themeId);
  const themeConfig = preset || custom;
  if (!themeConfig) return undefined;

  const isDark = preset?.isDark !== undefined ? preset.isDark : theme === 'dark';
  const outgoingColor = preset?.bubbleOutgoingColor || custom?.outgoing;
  const settings: ApiThemeSettings = {
    baseTheme: preset
      ? (isDark ? preset.darkBaseTheme || 'night' : preset.lightBaseTheme || 'day')
      : (isDark ? 'night' : 'day'),
    accentColor: themeConfig.accent,
    outgoingColors: outgoingColor ? [outgoingColor] : undefined,
  };

  return buildThemePalette(isDark ? 'dark' : 'light', settings);
}

export function buildMorowThemeOverrides(theme: ThemeKey, morow: MorowSettings) {
  return buildMorowThemePalette(theme, morow)?.variables;
}