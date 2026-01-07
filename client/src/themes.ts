export interface Theme {
  name: string;
  colors: {
    // Background colors
    background: string;
    backgroundSecondary: string;
    backgroundTertiary: string;

    // Text colors
    text: string;
    textSecondary: string;
    textTertiary: string;

    // Primary brand colors
    primary: string;
    primaryHover: string;
    primaryText: string; // Text color for content on primary background

    // Accent colors
    accent: string;

    // Border colors
    border: string;
    borderFocus: string;

    // Error/Warning colors
    error: string;
    errorBackground: string;

    // Success colors
    success: string;

    // Overlay colors
    overlay: string;
  };
  fonts: {
    body: string;
    heading: string;
  };
  images?: {
    logo?: string;
    backgroundPattern?: string;
  };
  decorativeElements?: string[]; // For falling words game
}

export const themes: Record<string, Theme> = {
  dark: {
    name: 'Dark',
    colors: {
      background: '#0a0a0a',
      backgroundSecondary: '#1a1a1a',
      backgroundTertiary: '#2a2a2a',
      text: '#ffffff',
      textSecondary: '#999999',
      textTertiary: '#666666',
      primary: '#1766A3',
      primaryHover: '#1a75b5',
      primaryText: '#ffffff',
      accent: '#3b82f6',
      border: '#333333',
      borderFocus: '#1766A3',
      error: '#cc0000',
      errorBackground: '#fee',
      success: '#10b981',
      overlay: 'rgba(0, 0, 0, 0.5)',
    },
    fonts: {
      body: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      heading:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    },
    decorativeElements: ['✦', '✧', '◆', '◇', '★'],
  },

  light: {
    name: 'Light',
    colors: {
      background: '#ffffff',
      backgroundSecondary: '#f5f5f5',
      backgroundTertiary: '#e8e8e8',
      text: '#0a0a0a',
      textSecondary: '#666666',
      textTertiary: '#999999',
      primary: '#1766A3',
      primaryHover: '#1a75b5',
      primaryText: '#ffffff',
      accent: '#3b82f6',
      border: '#d0d0d0',
      borderFocus: '#1766A3',
      error: '#cc0000',
      errorBackground: '#fff5f5',
      success: '#10b981',
      overlay: 'rgba(255, 255, 255, 0.9)',
    },
    fonts: {
      body: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      heading:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    },
    decorativeElements: ['✦', '✧', '◆', '◇', '★'],
  },

  spring: {
    name: 'Spring',
    colors: {
      background: '#f0f9f4',
      backgroundSecondary: '#ffffff',
      backgroundTertiary: '#e8f5ee',
      text: '#1a3d2e',
      textSecondary: '#4a7c5d',
      textTertiary: '#7aa88f',
      primary: '#48bb78',
      primaryHover: '#38a169',
      primaryText: '#ffffff',
      accent: '#f6ad55',
      border: '#c3dac3',
      borderFocus: '#48bb78',
      error: '#e53e3e',
      errorBackground: '#fff5f5',
      success: '#48bb78',
      overlay: 'rgba(240, 249, 244, 0.9)',
    },
    fonts: {
      body: 'Georgia, "Times New Roman", serif',
      heading:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    },
    decorativeElements: ['🌸', '🌺', '🌼', '🌻', '🌷', '🌹'],
  },

  winter: {
    name: 'Winter',
    colors: {
      background: '#e6f2f8',
      backgroundSecondary: '#ffffff',
      backgroundTertiary: '#d4e9f5',
      text: '#1e3a52',
      textSecondary: '#4a6b85',
      textTertiary: '#7a9bb8',
      primary: '#2c5f8d',
      primaryHover: '#234d73',
      primaryText: '#ffffff',
      accent: '#5db9e8',
      border: '#b8d4e8',
      borderFocus: '#2c5f8d',
      error: '#c53030',
      errorBackground: '#fff5f5',
      success: '#38a169',
      overlay: 'rgba(230, 242, 248, 0.9)',
    },
    fonts: {
      body: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      heading: 'Georgia, "Times New Roman", serif',
    },
    decorativeElements: ['❄', '❅', '❆', '⛄', '☃'],
  },

  catsAndDogs: {
    name: 'Cats & Dogs',
    colors: {
      background: '#fff8e7',
      backgroundSecondary: '#ffffff',
      backgroundTertiary: '#fff0cc',
      text: '#3d2817',
      textSecondary: '#6b4e2e',
      textTertiary: '#9d7e5c',
      primary: '#d97706',
      primaryHover: '#b45309',
      primaryText: '#ffffff',
      accent: '#8b5cf6',
      border: '#e5c89a',
      borderFocus: '#d97706',
      error: '#dc2626',
      errorBackground: '#fff5f5',
      success: '#059669',
      overlay: 'rgba(255, 248, 231, 0.9)',
    },
    fonts: {
      body: '"Comic Sans MS", "Chalkboard SE", "Comic Neue", cursive',
      heading: '"Comic Sans MS", "Chalkboard SE", "Comic Neue", cursive',
    },
    decorativeElements: ['🐱', '🐶', '🐕', '🐈', '🦮', '🐩'],
  },
};

export const defaultTheme = 'light';
