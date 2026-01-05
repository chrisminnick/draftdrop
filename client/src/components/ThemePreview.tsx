import React from 'react';
import { themes, type Theme } from '../themes';
import { useTheme } from '../contexts/ThemeContext';

/**
 * ThemePreview Component
 *
 * Shows a visual preview of all available themes.
 * This could be used in a settings page or theme selector.
 */
export function ThemePreview() {
  const { currentTheme, setTheme } = useTheme();

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '24px',
        padding: '24px',
      }}
    >
      {Object.entries(themes).map(([key, theme]) => (
        <ThemePreviewCard
          key={key}
          themeKey={key}
          theme={theme}
          isActive={currentTheme === key}
          onSelect={() => setTheme(key)}
        />
      ))}
    </div>
  );
}

interface ThemePreviewCardProps {
  themeKey: string;
  theme: Theme;
  isActive: boolean;
  onSelect: () => void;
}

function ThemePreviewCard({
  themeKey,
  theme,
  isActive,
  onSelect,
}: ThemePreviewCardProps) {
  return (
    <div
      onClick={onSelect}
      style={{
        border: isActive
          ? `3px solid ${theme.colors.primary}`
          : `1px solid ${theme.colors.border}`,
        borderRadius: '12px',
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'transform 0.2s',
        transform: isActive ? 'scale(1.02)' : 'scale(1)',
      }}
      onMouseEnter={(e) => {
        if (!isActive) {
          e.currentTarget.style.transform = 'scale(1.05)';
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = isActive ? 'scale(1.02)' : 'scale(1)';
      }}
    >
      {/* Mini preview of the theme */}
      <div
        style={{
          height: '150px',
          background: theme.colors.background,
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}
      >
        {/* Header bar */}
        <div
          style={{
            height: '24px',
            background: theme.colors.backgroundSecondary,
            borderRadius: '4px',
            border: `1px solid ${theme.colors.border}`,
          }}
        />

        {/* Content area */}
        <div
          style={{
            flex: 1,
            background: theme.colors.backgroundSecondary,
            borderRadius: '8px',
            border: `1px solid ${theme.colors.border}`,
            padding: '8px',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
          }}
        >
          <div
            style={{
              height: '12px',
              width: '60%',
              background: theme.colors.text,
              borderRadius: '2px',
              opacity: 0.9,
            }}
          />
          <div
            style={{
              height: '8px',
              width: '80%',
              background: theme.colors.textSecondary,
              borderRadius: '2px',
            }}
          />
          <div
            style={{
              height: '8px',
              width: '70%',
              background: theme.colors.textSecondary,
              borderRadius: '2px',
            }}
          />
        </div>

        {/* Button */}
        <div
          style={{
            height: '32px',
            background: theme.colors.primary,
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span
            style={{
              color: theme.colors.text,
              fontSize: '12px',
              fontWeight: 600,
            }}
          >
            Button
          </span>
        </div>
      </div>

      {/* Theme info */}
      <div
        style={{
          padding: '12px 16px',
          background: theme.colors.backgroundSecondary,
          borderTop: `1px solid ${theme.colors.border}`,
        }}
      >
        <h3
          style={{
            margin: 0,
            fontSize: '16px',
            fontWeight: 600,
            color: theme.colors.text,
            fontFamily: theme.fonts.heading,
            marginBottom: '4px',
          }}
        >
          {theme.name}
          {isActive && ' ✓'}
        </h3>
        <p
          style={{
            margin: 0,
            fontSize: '12px',
            color: theme.colors.textSecondary,
            fontFamily: theme.fonts.body,
          }}
        >
          {getThemeDescription(themeKey)}
        </p>
      </div>
    </div>
  );
}

function getThemeDescription(themeKey: string): string {
  const descriptions: Record<string, string> = {
    dark: 'Classic dark mode with blue accents',
    spring: 'Fresh and light with green tones',
    winter: 'Cool blues with elegant typography',
    catsAndDogs: 'Playful and fun with warm colors',
  };
  return descriptions[themeKey] || 'Custom theme';
}
