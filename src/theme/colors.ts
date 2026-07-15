export const palette = {
  // Core greens — the app's identity
  forest900: '#0B2B1F',
  forest800: '#123B2A',
  forest700: '#1B5237',
  forest600: '#237045',
  primary: '#2F9E58', // main brand green
  primaryDark: '#237045',
  primaryLight: '#5CC788',
  mint: '#A7F0C4',
  mintSoft: '#E4FAEC',

  // Neutrals
  ink: '#101815',
  slate700: '#374B42',
  slate500: '#6B8177',
  slate300: '#AFC2B7',
  slate100: '#E4EDE8',
  cream: '#F7FBF8',
  white: '#FFFFFF',

  // Semantic
  danger: '#D14343',
  dangerSoft: '#FBE4E4',
  warning: '#E0A129',
  warningSoft: '#FBF0D9',
  success: '#2F9E58',
  successSoft: '#E4FAEC',
  info: '#2E7DBF',
  infoSoft: '#E1EFFA',
} as const;

export interface AppTheme {
  mode: 'light' | 'dark';
  background: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryDark: string;
  primaryLight: string;
  onPrimary: string;
  danger: string;
  dangerSoft: string;
  warning: string;
  warningSoft: string;
  success: string;
  successSoft: string;
  info: string;
  infoSoft: string;
}

export const lightTheme: AppTheme = {
  mode: 'light',
  background: palette.cream,
  surface: palette.white,
  surfaceAlt: palette.mintSoft,
  border: palette.slate100,
  textPrimary: palette.ink,
  textSecondary: palette.slate700,
  textMuted: palette.slate500,
  primary: palette.primary,
  primaryDark: palette.primaryDark,
  primaryLight: palette.primaryLight,
  onPrimary: palette.white,
  danger: palette.danger,
  dangerSoft: palette.dangerSoft,
  warning: palette.warning,
  warningSoft: palette.warningSoft,
  success: palette.success,
  successSoft: palette.successSoft,
  info: palette.info,
  infoSoft: palette.infoSoft,
};

export const darkTheme: AppTheme = {
  mode: 'dark',
  background: palette.forest900,
  surface: palette.forest800,
  surfaceAlt: palette.forest700,
  border: palette.slate700,
  textPrimary: palette.mintSoft,
  textSecondary: palette.slate300,
  textMuted: palette.slate500,
  primary: palette.primaryLight,
  primaryDark: palette.primary,
  primaryLight: palette.mint,
  onPrimary: palette.forest900,
  danger: '#F0827D',
  dangerSoft: '#3A1E1E',
  warning: '#F0C368',
  warningSoft: '#3A2F14',
  success: palette.primaryLight,
  successSoft: '#173A26',
  info: '#7DB8EA',
  infoSoft: '#173042',
};
