import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

export function UserMenu() {
  const navigate = useNavigate();
  const { user, isAdmin, logout } = useAuth();
  const { currentTheme, theme, setTheme, availableThemes } = useTheme();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
        setShowThemeMenu(false);
      }
    }

    if (showUserMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [showUserMenu]);

  return (
    <div style={{ position: 'relative' }} ref={menuRef}>
      <button
        onClick={() => setShowUserMenu(!showUserMenu)}
        style={{
          width: 40,
          height: 40,
          borderRadius: '50%',
          border: `2px solid ${theme.colors.primary}`,
          background: theme.colors.backgroundSecondary,
          color: theme.colors.text,
          fontSize: 20,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        title={user?.name || user?.email}
      >
        {user?.avatar || '👤'}
      </button>
      {showUserMenu && (
        <div
          style={{
            position: 'absolute',
            top: 48,
            right: 0,
            background: theme.colors.backgroundSecondary,
            border: `1px solid ${theme.colors.border}`,
            borderRadius: 8,
            minWidth: 200,
            boxShadow: `0 4px 12px ${theme.colors.overlay}`,
            zIndex: 100,
          }}
        >
          <div
            style={{
              padding: '12px 16px',
              borderBottom: `1px solid ${theme.colors.border}`,
              fontSize: 12,
              color: theme.colors.textSecondary,
            }}
          >
            {user?.name || user?.email}
          </div>

          {/* Theme selector */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowThemeMenu(!showThemeMenu)}
              style={{
                width: '100%',
                padding: '12px 16px',
                background: 'none',
                border: 'none',
                color: theme.colors.text,
                textAlign: 'left',
                cursor: 'pointer',
                fontSize: 14,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background =
                  theme.colors.backgroundTertiary)
              }
              onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
            >
              <span>🎨 Theme: {theme.name}</span>
              <span>{showThemeMenu ? '▲' : '▼'}</span>
            </button>
            {showThemeMenu && (
              <div
                style={{
                  position: 'absolute',
                  right: '100%',
                  top: 0,
                  marginRight: 8,
                  background: theme.colors.backgroundSecondary,
                  border: `1px solid ${theme.colors.border}`,
                  borderRadius: 8,
                  minWidth: 150,
                  boxShadow: `0 4px 12px ${theme.colors.overlay}`,
                  zIndex: 101,
                }}
              >
                {availableThemes.map((themeName) => (
                  <button
                    key={themeName}
                    onClick={() => {
                      setTheme(themeName);
                      setShowThemeMenu(false);
                      setShowUserMenu(false);
                    }}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      background:
                        currentTheme === themeName
                          ? theme.colors.backgroundTertiary
                          : 'none',
                      border: 'none',
                      color: theme.colors.text,
                      textAlign: 'left',
                      cursor: 'pointer',
                      fontSize: 14,
                      fontWeight: currentTheme === themeName ? 600 : 400,
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background =
                        theme.colors.backgroundTertiary)
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background =
                        currentTheme === themeName
                          ? theme.colors.backgroundTertiary
                          : 'none')
                    }
                  >
                    {currentTheme === themeName && '✓ '}
                    {themeName.charAt(0).toUpperCase() +
                      themeName.slice(1).replace(/([A-Z])/g, ' $1')}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => {
              navigate('/profile');
              setShowUserMenu(false);
            }}
            style={{
              width: '100%',
              padding: '12px 16px',
              background: 'none',
              border: 'none',
              color: theme.colors.text,
              textAlign: 'left',
              cursor: 'pointer',
              fontSize: 14,
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background =
                theme.colors.backgroundTertiary)
            }
            onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
          >
            👤 Profile
          </button>
          {isAdmin && (
            <button
              onClick={() => {
                navigate('/admin');
                setShowUserMenu(false);
              }}
              style={{
                width: '100%',
                padding: '12px 16px',
                background: 'none',
                border: 'none',
                color: theme.colors.text,
                textAlign: 'left',
                cursor: 'pointer',
                fontSize: 14,
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background =
                  theme.colors.backgroundTertiary)
              }
              onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
            >
              👑 Admin
            </button>
          )}
          <button
            onClick={() => {
              logout();
              setShowUserMenu(false);
              navigate('/login');
            }}
            style={{
              width: '100%',
              padding: '12px 16px',
              background: 'none',
              border: 'none',
              borderTop: `1px solid ${theme.colors.border}`,
              color: theme.colors.error,
              textAlign: 'left',
              cursor: 'pointer',
              fontSize: 14,
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background =
                theme.colors.backgroundTertiary)
            }
            onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
          >
            🚪 Logout
          </button>
        </div>
      )}
    </div>
  );
}
