import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const BUILT_IN_AVATARS = [
  '👤',
  '😀',
  '😎',
  '🤓',
  '🧑‍💻',
  '👨‍💻',
  '👩‍💻',
  '🧙',
  '🧙‍♂️',
  '🧙‍♀️',
  '🦸',
  '🦸‍♂️',
  '🦸‍♀️',
  '🥷',
  '👨‍🎨',
  '👩‍🎨',
  '👨‍🚀',
  '👩‍🚀',
  '🐱',
  '🐶',
  '🦊',
  '🐼',
  '🐨',
  '🦁',
  '🐯',
  '🦄',
  '🐉',
  '🦖',
  '🤖',
  '👽',
  '🎭',
  '🎨',
  '📚',
  '✨',
  '🌟',
  '⚡',
  '🔥',
  '💎',
  '🎯',
  '🚀',
];

export function ProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const { theme } = useTheme();
  const [name, setName] = useState(user?.name || '');
  const [username, setUsername] = useState(user?.username || '');
  const [avatar, setAvatar] = useState(user?.avatar || '👤');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const updateData: {
        name?: string;
        username?: string;
        avatar?: string;
      } = {};

      if (name !== user?.name) {
        updateData.name = name;
      }

      if (username !== user?.username) {
        updateData.username = username;
      }

      if (avatar !== user?.avatar) {
        updateData.avatar = avatar;
      }

      await updateProfile(updateData);
      setSuccess('Profile updated successfully');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) {
    return null;
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: theme.colors.backgroundTertiary,
        padding: '40px 20px',
      }}
    >
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div
          style={{
            marginBottom: '24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <h1
            style={{
              fontSize: '32px',
              fontWeight: 700,
              color: theme.colors.text,
            }}
          >
            Profile
          </h1>
          <button
            onClick={() => navigate('/')}
            style={{
              padding: '8px 16px',
              background: theme.colors.backgroundSecondary,
              color: theme.colors.text,
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
            }}
          >
            Back to Projects
          </button>
        </div>

        <div
          style={{
            background: theme.colors.backgroundSecondary,
            borderRadius: '12px',
            padding: '32px',
            marginBottom: '24px',
          }}
        >
          <div
            style={{
              marginBottom: '24px',
              paddingBottom: '24px',
              borderBottom: `1px solid ${theme.colors.border}`,
            }}
          >
            <h2
              style={{
                fontSize: '20px',
                fontWeight: 600,
                marginBottom: '16px',
                color: theme.colors.text,
              }}
            >
              Account Information
            </h2>
            <div style={{ marginBottom: '12px' }}>
              <div
                style={{ fontSize: '14px', color: theme.colors.textSecondary }}
              >
                Email
              </div>
              <div
                style={{
                  fontSize: '16px',
                  fontWeight: 500,
                  color: theme.colors.text,
                }}
              >
                {user.email}
              </div>
            </div>
            <div>
              <div
                style={{ fontSize: '14px', color: theme.colors.textSecondary }}
              >
                Role
              </div>
              <div
                style={{
                  fontSize: '16px',
                  fontWeight: 500,
                  color: theme.colors.text,
                }}
              >
                {user.role === 'admin' ? '👑 Admin' : 'User'}
              </div>
            </div>
          </div>

          {error && (
            <div
              style={{
                padding: '12px',
                marginBottom: '20px',
                background: theme.colors.errorBackground,
                color: theme.colors.error,
                borderRadius: '6px',
                fontSize: '14px',
              }}
            >
              {error}
            </div>
          )}

          {success && (
            <div
              style={{
                padding: '12px',
                marginBottom: '20px',
                background: theme.colors.success + '20',
                color: theme.colors.success,
                borderRadius: '6px',
                fontSize: '14px',
              }}
            >
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <h2
              style={{
                fontSize: '20px',
                fontWeight: 600,
                marginBottom: '16px',
                color: theme.colors.text,
              }}
            >
              Update Profile
            </h2>

            <div style={{ marginBottom: '20px' }}>
              <label
                style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontWeight: 600,
                  fontSize: '14px',
                  color: theme.colors.text,
                }}
              >
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: `1px solid ${theme.colors.border}`,
                  borderRadius: '6px',
                  fontSize: '14px',
                  background: theme.colors.background,
                  color: theme.colors.text,
                }}
                placeholder="your-username"
              />
              <div
                style={{
                  fontSize: '12px',
                  color: theme.colors.textSecondary,
                  marginTop: '4px',
                }}
              >
                Used in public URLs (letters, numbers, and hyphens only)
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label
                style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontWeight: 600,
                  fontSize: '14px',
                  color: theme.colors.text,
                }}
              >
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: `1px solid ${theme.colors.border}`,
                  borderRadius: '6px',
                  fontSize: '14px',
                  boxSizing: 'border-box',
                  background: theme.colors.background,
                  color: theme.colors.text,
                }}
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label
                style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontWeight: 600,
                  fontSize: '14px',
                  color: theme.colors.text,
                }}
              >
                Avatar
              </label>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  marginBottom: 12,
                }}
              >
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: '50%',
                    border: `2px solid ${theme.colors.primary}`,
                    background: theme.colors.backgroundTertiary,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 32,
                  }}
                >
                  {avatar}
                </div>
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontSize: 14,
                      color: theme.colors.textSecondary,
                      marginBottom: 8,
                    }}
                  >
                    Select an icon or enter any emoji
                  </div>
                  <input
                    type="text"
                    value={avatar}
                    onChange={(e) => setAvatar(e.target.value)}
                    placeholder="Enter emoji"
                    maxLength={2}
                    style={{
                      width: '100px',
                      padding: '8px',
                      border: `1px solid ${theme.colors.border}`,
                      borderRadius: '6px',
                      fontSize: '24px',
                      textAlign: 'center',
                      background: theme.colors.background,
                      color: theme.colors.text,
                    }}
                  />
                </div>
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(48px, 1fr))',
                  gap: 8,
                }}
              >
                {BUILT_IN_AVATARS.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setAvatar(icon)}
                    style={{
                      width: 48,
                      height: 48,
                      border:
                        avatar === icon
                          ? `2px solid ${theme.colors.primary}`
                          : `1px solid ${theme.colors.border}`,
                      borderRadius: 8,
                      background:
                        avatar === icon
                          ? theme.colors.primary + '20'
                          : theme.colors.backgroundSecondary,
                      fontSize: 24,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '12px',
                background: loading
                  ? theme.colors.textSecondary
                  : theme.colors.primary,
                color: theme.colors.text,
                border: 'none',
                borderRadius: '6px',
                fontSize: '16px',
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? 'Updating...' : 'Update Profile'}
            </button>
          </form>

          <div
            style={{
              marginTop: '24px',
              paddingTop: '24px',
              borderTop: `1px solid ${theme.colors.border}`,
            }}
          >
            <h3
              style={{
                fontSize: '16px',
                fontWeight: 600,
                marginBottom: '8px',
                color: theme.colors.text,
              }}
            >
              Forgot Password?
            </h3>
            <p
              style={{
                fontSize: '14px',
                color: theme.colors.textSecondary,
                marginBottom: '12px',
              }}
            >
              Use the forgot password link on the login page to reset your
              password.
            </p>
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <button
            onClick={handleLogout}
            style={{
              padding: '12px 24px',
              background: theme.colors.error,
              color: theme.colors.text,
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
