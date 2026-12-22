import type { NatureTheme } from '../../types/domain.ts';

export const DEFAULT_NATURE_THEME: NatureTheme = 'forest_green';

export const NATURE_THEME_IDS: readonly NatureTheme[] = [
  'forest_green',
  'deep_ocean',
  'sunset_desert',
];

export interface NatureThemePreset {
  id: NatureTheme;
  motif: 'fern' | 'kelp' | 'agave';
  lightGradientClass: string;
  darkGradientClass: string;
  swatchHex: {
    light: [string, string, string];
    dark: [string, string, string];
  };
  metaThemeColor: {
    light: string;
    dark: string;
  };
}

export const NATURE_THEME_PRESETS: Record<NatureTheme, NatureThemePreset> = {
  forest_green: {
    id: 'forest_green',
    motif: 'fern',
    lightGradientClass: 'from-[#E4F4EA] via-[#F2F9F4] to-[#DCF0E4]',
    darkGradientClass: 'from-[#071410] via-[#0F2820] to-[#14352A]',
    swatchHex: {
      light: ['#F2F9F4', '#0D7A5F', '#4ADE80'],
      dark: ['#08120F', '#2CC295', '#86EFAC'],
    },
    metaThemeColor: {
      light: '#EDF6F0',
      dark: '#08120F',
    },
  },
  deep_ocean: {
    id: 'deep_ocean',
    motif: 'kelp',
    lightGradientClass: 'from-[#E0F2FE] via-[#F0F9FF] to-[#CCFBF1]',
    darkGradientClass: 'from-[#050D18] via-[#0B1E33] to-[#0D2E3F]',
    swatchHex: {
      light: ['#F0F9FF', '#0369A1', '#2DD4BF'],
      dark: ['#060E18', '#38BDF8', '#2DD4BF'],
    },
    metaThemeColor: {
      light: '#EAF5FB',
      dark: '#060E18',
    },
  },
  sunset_desert: {
    id: 'sunset_desert',
    motif: 'agave',
    lightGradientClass: 'from-[#FDE7D4] via-[#FDF5EC] to-[#FCE2DB]',
    darkGradientClass: 'from-[#160D10] via-[#2A1718] to-[#361E19]',
    swatchHex: {
      light: ['#FDF6EF', '#C2410C', '#F59E0B'],
      dark: ['#140D10', '#FB923C', '#FBBF24'],
    },
    metaThemeColor: {
      light: '#FAF0E6',
      dark: '#140D10',
    },
  },
};

export function isNatureTheme(value: unknown): value is NatureTheme {
  return value === 'forest_green' || value === 'deep_ocean' || value === 'sunset_desert';
}

export function resolveNatureTheme(value: unknown): NatureTheme {
  return isNatureTheme(value) ? value : DEFAULT_NATURE_THEME;
}

export function getNextNatureTheme(current: NatureTheme): NatureTheme {
  const index = NATURE_THEME_IDS.indexOf(current);
  const nextIndex = index === -1 ? 0 : (index + 1) % NATURE_THEME_IDS.length;
  return NATURE_THEME_IDS[nextIndex] ?? DEFAULT_NATURE_THEME;
}

export function getNatureThemeMetaColor(theme: NatureTheme, mode: 'light' | 'dark'): string {
  const preset = NATURE_THEME_PRESETS[resolveNatureTheme(theme)];
  return mode === 'dark' ? preset.metaThemeColor.dark : preset.metaThemeColor.light;
}
