# Theming System

This project uses a modular theming system that allows users to switch between different visual themes.

## 🚀 Quick Start

### For Users

1. Click your avatar icon in the top-right corner
2. Click "🎨 Theme" in the menu
3. Select your preferred theme from the dropdown
4. Your choice is automatically saved!

### For Developers

```tsx
import { useTheme } from '../contexts/ThemeContext';

function MyComponent() {
  const { theme } = useTheme();
  return <div style={{ color: theme.colors.text }}>Hello!</div>;
}
```

## Architecture

The theming system consists of:

1. **Theme Definitions** (`src/themes.ts`) - Contains all available themes
2. **Theme Context** (`src/contexts/ThemeContext.tsx`) - React context for theme management
3. **Global Styles** (`src/styles.css`) - CSS variables and base styles
4. **Style Helpers** (`src/utils/themedStyles.ts`) - Helper functions for common themed styles

## Available Themes

- **Dark** - The original dark theme with blue accents
- **Spring** - Light and fresh with green tones and serif fonts
- **Winter** - Cool blues and whites with elegant typography
- **Cats & Dogs** - Playful warm colors with fun Comic Sans fonts

## Using Themes in Components

### Basic Usage

```tsx
import { useTheme } from '../contexts/ThemeContext';

function MyComponent() {
  const { theme } = useTheme();

  return (
    <div
      style={{
        background: theme.colors.background,
        color: theme.colors.text,
        padding: '20px',
      }}
    >
      Content
    </div>
  );
}
```

### Using Style Helpers

```tsx
import { useTheme } from '../contexts/ThemeContext';
import { createThemedStyles } from '../utils/themedStyles';

function MyComponent() {
  const { theme } = useTheme();
  const styles = createThemedStyles(theme);

  return (
    <div style={styles.page}>
      <div style={styles.card}>Card content</div>
      <button style={styles.buttonPrimary}>Primary Action</button>
    </div>
  );
}
```

### Switching Themes

The theme selector is built into the UserMenu component. Users can:

1. Click their avatar icon in the top right
2. Click on "🎨 Theme" to open the theme submenu
3. Select their preferred theme
4. The selection is automatically saved to localStorage

## Theme Structure

Each theme in `themes.ts` has the following structure:

```typescript
{
  name: string;           // Display name
  colors: {
    background: string;            // Main background
    backgroundSecondary: string;   // Cards, modals
    backgroundTertiary: string;    // Hover states
    text: string;                  // Main text
    textSecondary: string;         // Secondary text
    textTertiary: string;          // Disabled/placeholder text
    primary: string;               // Primary action color
    primaryHover: string;          // Primary hover state
    accent: string;                // Accent/highlight color
    border: string;                // Border color
    borderFocus: string;           // Focused border
    error: string;                 // Error text
    errorBackground: string;       // Error background
    success: string;               // Success color
    overlay: string;               // Modal overlays
  };
  fonts: {
    body: string;          // Body text font
    heading: string;       // Heading font
  };
  images?: {
    logo?: string;         // Optional custom logo
    backgroundPattern?: string;  // Optional background pattern
  };
}
```

## Adding a New Theme

1. Open `src/themes.ts`
2. Add a new theme object to the `themes` export:

```typescript
export const themes: Record<string, Theme> = {
  // ... existing themes

  myNewTheme: {
    name: 'My New Theme',
    colors: {
      background: '#...',
      // ... define all colors
    },
    fonts: {
      body: 'Arial, sans-serif',
      heading: 'Georgia, serif',
    },
  },
};
```

3. The new theme will automatically appear in the theme selector!

## Migrating Components to Use Themes

When converting a component from hardcoded colors to themes:

1. Import `useTheme`:

   ```tsx
   import { useTheme } from '../contexts/ThemeContext';
   ```

2. Get the theme:

   ```tsx
   const { theme } = useTheme();
   ```

3. Replace hardcoded colors:

   - `#0a0a0a` → `theme.colors.background`
   - `#1a1a1a` → `theme.colors.backgroundSecondary`
   - `#fff` or `#ffffff` → `theme.colors.text`
   - `#999` or similar → `theme.colors.textSecondary`
   - `#1766A3` → `theme.colors.primary`
   - `#333` borders → `theme.colors.border`

4. Use opacity sparingly - prefer semantic color names instead

## CSS Variables

All theme colors are also available as CSS variables:

- `var(--color-background)`
- `var(--color-text)`
- `var(--color-primary)`
- etc.

These are automatically set on the document root when the theme changes.

## Best Practices

1. **Use semantic colors**: Use `theme.colors.textSecondary` instead of hardcoding `#999`
2. **Avoid opacity tricks**: Instead of `opacity: 0.6`, use the appropriate semantic color
3. **Test all themes**: When creating new components, test with all available themes
4. **Consistent spacing**: Spacing values don't need to be themed (use pixels/rem)
5. **Font families**: Access via `theme.fonts.body` and `theme.fonts.heading`

## Future Enhancements

Potential improvements to the theming system:

- [ ] Theme preview thumbnails in the selector
- [ ] Custom theme creation by users
- [ ] Theme-specific images/logos
- [ ] Dark mode auto-detection
- [ ] Transition animations between theme switches
- [ ] Per-project theme preferences
