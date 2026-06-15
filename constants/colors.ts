export const Colors = {
  primary: '#0F766E',
  primaryDark: '#115E59',
  primaryLight: '#14B8A6',
  primarySurface: '#ECFDF5',

  secondary: '#0D9488',
  secondaryDark: '#0F766E',
  secondarySurface: '#F0FDFA',

  warning: '#F79009',
  warningSurface: '#FFFAEB',

  error: '#F63D68',
  errorSurface: '#FFF1F3',

  info: '#0891B2',
  infoSurface: '#ECFEFF',

  background: '#F2F6F5',
  surface: '#FFFFFF',
  border: '#D9E4E2',
  borderLight: '#ECF2F1',

  text: {
    primary: '#0F172A',
    secondary: '#475569',
    tertiary: '#64748B',
    disabled: '#D1D5DB',
    inverse: '#FFFFFF',
  },

  category: {
    generic: '#0F766E',
    paper: '#0F766E',
    glass: '#0E7490',
    textile: '#0D9488',
    furniture: '#115E59',
    'e-waste': '#334155',
    batteries: '#15803D',
    plastic: '#0F766E',
    metal: '#475569',
  } as Record<string, string>,

  categoryBg: {
    generic: '#ECFDF5',
    paper: '#ECFDF5',
    glass: '#ECFEFF',
    textile: '#F0FDFA',
    furniture: '#F0FDFA',
    'e-waste': '#F8FAFC',
    batteries: '#F0FDF4',
    plastic: '#ECFDF5',
    metal: '#F8FAFC',
  } as Record<string, string>,

  status: {
    available: '#12B76A',
    accepted: '#0F766E',
    rejected: '#F63D68',
    counter: '#F79009',
    completed: '#6B7280',
  } as Record<string, string>,

  statusBg: {
    available: '#EDFCF2',
    accepted: '#ECFDF5',
    rejected: '#FFF1F3',
    counter: '#FFFAEB',
    completed: '#F9FAFB',
  } as Record<string, string>,
};
