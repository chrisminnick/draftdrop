import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const { theme } = useTheme();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    if (!token) {
      setError('Invalid reset link');
      return;
    }

    setLoading(true);

    try {
      await resetPassword(token, password);
      navigate('/login', {
        state: { message: 'Password reset successful! Please log in.' },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Password reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: theme.colors.primary,
        padding: '20px',
      }}
    >
      <div
        className="auth-container"
        style={{
          background: theme.colors.backgroundSecondary,
          padding: '40px',
          borderRadius: '12px',
          boxShadow: `0 10px 40px ${theme.colors.overlay}`,
          width: '100%',
          maxWidth: '400px',
        }}
      >
        <h1
          className="auth-title"
          style={{
            marginBottom: '8px',
            fontSize: '28px',
            fontWeight: 700,
            color: theme.colors.text,
          }}
        >
          Set New Password
        </h1>
        <p
          className="auth-subtitle"
          style={{
            marginBottom: '32px',
            color: theme.colors.textSecondary,
            fontSize: '14px',
          }}
        >
          Choose a strong password for your account
        </p>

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

        <form onSubmit={handleSubmit}>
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
              New Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="At least 8 characters"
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

          <div style={{ marginBottom: '24px' }}>
            <label
              style={{
                display: 'block',
                marginBottom: '8px',
                fontWeight: 600,
                fontSize: '14px',
                color: theme.colors.text,
              }}
            >
              Confirm Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              placeholder="Repeat password"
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

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '12px',
              background: loading
                ? theme.colors.textSecondary
                : theme.colors.primary,
              color: theme.colors.backgroundSecondary,
              border: 'none',
              borderRadius: '6px',
              fontSize: '16px',
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
