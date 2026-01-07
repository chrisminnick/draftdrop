import React from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';

export function Footer() {
  const { theme } = useTheme();
  const currentYear = new Date().getFullYear();

  return (
    <footer
      style={{
        borderTop: `1px solid ${theme.colors.border}`,
        padding: '24px 32px',
        background: theme.colors.background,
        textAlign: 'center',
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div
          style={{
            fontSize: 14,
            color: theme.colors.textSecondary,
          }}
        >
          <strong style={{ color: theme.colors.text }}>DraftDrop</strong> &copy;{' '}
          {currentYear}
        </div>
        <div
          style={{
            display: 'flex',
            gap: 16,
            justifyContent: 'center',
            flexWrap: 'wrap',
            fontSize: 14,
          }}
        >
          <Link
            to="/help"
            style={{
              color: theme.colors.textSecondary,
              textDecoration: 'none',
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.color = theme.colors.primary)
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.color = theme.colors.textSecondary)
            }
          >
            Help
          </Link>
          <Link
            to="/privacy"
            style={{
              color: theme.colors.textSecondary,
              textDecoration: 'none',
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.color = theme.colors.primary)
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.color = theme.colors.textSecondary)
            }
          >
            Privacy Policy
          </Link>
          <Link
            to="/terms"
            style={{
              color: theme.colors.textSecondary,
              textDecoration: 'none',
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.color = theme.colors.primary)
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.color = theme.colors.textSecondary)
            }
          >
            Terms of Use
          </Link>
        </div>
      </div>
    </footer>
  );
}
