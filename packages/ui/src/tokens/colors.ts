export const colors = {
  // Core brand — Flow
  primary: '#F06E1D',
  primaryHover: '#F58B44',
  primaryPress: '#D4601A',
  primarySubtle: '#FEF0E6',

  // Surfaces
  surface: '#FDF5EB',
  surfaceRaised: '#FFFFFF',
  surfaceSubtle: '#F7EFE0',
  surfaceDark: '#1A1B2E',
  surfaceDarkRaised: '#252637',

  // Text
  textPrimary: '#4B5161',
  textSecondary: '#7A8094',
  textDisabled: '#B0B5C4',
  textInverse: '#FDF5EB',

  // Accents
  sky: '#52B6DE',
  skySubtle: '#EBF7FD',

  // Semantic
  success: '#4CAF82',
  successSubtle: '#EBF7F1',
  error: '#E85555',
  errorSubtle: '#FDEAEA',
  warning: '#F4A72B',
  warningSubtle: '#FEF6E6',

  // Borders
  border: '#E8E0D0',
  borderSubtle: '#F0E8D8',
  borderStrong: '#C8BBA8',
} as const

export type ColorToken = keyof typeof colors

// Forbidden — never use raw hex in component files.
// Import from this file only.
