import { CSSProperties } from 'react';
import { Theme } from '../themes';

/**
 * Helper functions to create themed styles
 */

export const createThemedStyles = (theme: Theme) => ({
  // Page containers
  page: {
    minHeight: '100vh',
    background: theme.colors.background,
    color: theme.colors.text,
    padding: '40px 20px',
  } as CSSProperties,

  pageFullHeight: {
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    background: theme.colors.background,
  } as CSSProperties,

  // Cards and containers
  card: {
    background: theme.colors.backgroundSecondary,
    border: `2px solid ${theme.colors.border}`,
    borderRadius: 12,
    padding: '20px 24px',
    color: theme.colors.text,
  } as CSSProperties,

  // Buttons
  buttonPrimary: {
    background: theme.colors.primary,
    color: theme.colors.text,
    border: 'none',
    borderRadius: 8,
    padding: '12px 24px',
    fontSize: 16,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  } as CSSProperties,

  buttonSecondary: {
    background: theme.colors.backgroundTertiary,
    color: theme.colors.text,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: 8,
    padding: '12px 24px',
    fontSize: 16,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  } as CSSProperties,

  buttonText: {
    background: 'none',
    border: 'none',
    color: theme.colors.primary,
    cursor: 'pointer',
    fontSize: 14,
    padding: 0,
  } as CSSProperties,

  // Headers
  header: {
    padding: '16px 24px',
    borderBottom: `1px solid ${theme.colors.border}`,
    background: theme.colors.background,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  } as CSSProperties,

  // Text styles
  textSecondary: {
    color: theme.colors.textSecondary,
  } as CSSProperties,

  textTertiary: {
    color: theme.colors.textTertiary,
  } as CSSProperties,

  // Error/Success messages
  errorBox: {
    padding: '16px',
    marginBottom: '24px',
    background: theme.colors.errorBackground,
    color: theme.colors.error,
    borderRadius: 8,
    textAlign: 'center',
  } as CSSProperties,

  // Loading states
  loading: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    background: theme.colors.background,
    color: theme.colors.text,
  } as CSSProperties,
});

/**
 * Get hover style for primary button
 */
export const getPrimaryButtonHover = (theme: Theme): CSSProperties => ({
  background: theme.colors.primaryHover,
});

/**
 * Get hover style for secondary elements
 */
export const getSecondaryHover = (theme: Theme): CSSProperties => ({
  background: theme.colors.backgroundTertiary,
});
