/**
 * Example Component: Theme Usage
 *
 * This file demonstrates best practices for using the theming system
 * in your components. Copy these patterns when creating new components.
 */

import React from 'react';
import { useTheme } from '../contexts/ThemeContext';
import {
  createThemedStyles,
  getPrimaryButtonHover,
} from '../utils/themedStyles';

export function ExampleThemedComponent() {
  const { theme } = useTheme();
  const styles = createThemedStyles(theme);

  // Method 1: Use pre-defined style helpers
  return (
    <div style={styles.page}>
      <h1>Using Pre-defined Styles</h1>

      <div style={styles.card}>
        <p>This is a card using the pre-defined card style.</p>
        <button
          style={styles.buttonPrimary}
          onMouseEnter={(e) =>
            Object.assign(e.currentTarget.style, getPrimaryButtonHover(theme))
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.background = theme.colors.primary)
          }
        >
          Primary Button
        </button>
      </div>

      <div style={styles.card}>
        <p style={styles.textSecondary}>This is secondary text</p>
        <p style={styles.textTertiary}>This is tertiary text</p>
      </div>
    </div>
  );
}

// Method 2: Custom inline styles using theme colors
export function ExampleCustomStyles() {
  const { theme } = useTheme();

  return (
    <div
      style={{
        minHeight: '100vh',
        background: theme.colors.background,
        padding: '20px',
      }}
    >
      <div
        style={{
          maxWidth: '800px',
          margin: '0 auto',
          background: theme.colors.backgroundSecondary,
          border: `1px solid ${theme.colors.border}`,
          borderRadius: '12px',
          padding: '24px',
        }}
      >
        <h2
          style={{
            fontFamily: theme.fonts.heading,
            color: theme.colors.text,
            marginBottom: '16px',
          }}
        >
          Custom Themed Component
        </h2>

        <p
          style={{
            fontFamily: theme.fonts.body,
            color: theme.colors.textSecondary,
            lineHeight: 1.6,
          }}
        >
          This component uses custom inline styles but still references theme
          colors for consistency.
        </p>

        <div
          style={{
            display: 'flex',
            gap: '12px',
            marginTop: '24px',
          }}
        >
          <button
            style={{
              background: theme.colors.primary,
              color: theme.colors.text,
              border: 'none',
              borderRadius: '8px',
              padding: '10px 20px',
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            Action
          </button>

          <button
            style={{
              background: 'transparent',
              color: theme.colors.textSecondary,
              border: `1px solid ${theme.colors.border}`,
              borderRadius: '8px',
              padding: '10px 20px',
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// Method 3: Mix of pre-defined and custom
export function ExampleMixedApproach() {
  const { theme } = useTheme();
  const styles = createThemedStyles(theme);

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <h1 style={{ margin: 0, color: theme.colors.text }}>Mixed Approach</h1>
        <nav style={{ display: 'flex', gap: '16px' }}>
          <button style={styles.buttonPrimary}>Save</button>
          <button style={styles.buttonSecondary}>Cancel</button>
        </nav>
      </header>

      <main
        style={{
          flex: 1,
          padding: '24px',
          maxWidth: '1200px',
          margin: '0 auto',
          width: '100%',
        }}
      >
        <div style={styles.card}>
          <h2
            style={{
              color: theme.colors.text,
              fontFamily: theme.fonts.heading,
            }}
          >
            Content Section
          </h2>
          <p style={styles.textSecondary}>
            This example mixes pre-defined styles with custom ones for maximum
            flexibility.
          </p>
        </div>

        {/* Error message example */}
        <div style={styles.errorBox}>
          ⚠️ This is an error message using the pre-defined error style
        </div>
      </main>
    </div>
  );
}
