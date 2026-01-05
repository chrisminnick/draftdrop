import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { forgotPassword } = useAuth();
  const { theme } = useTheme();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await forgotPassword(email);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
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
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>✓</div>
          <h1
            style={{
              marginBottom: '16px',
              fontSize: '24px',
              fontWeight: 700,
              color: theme.colors.text,
            }}
          >
            Check Your Email
          </h1>
          <p
            style={{
              marginBottom: '24px',
              color: theme.colors.textSecondary,
              lineHeight: 1.5,
            }}
          >
            If an account exists with that email, we've sent a password reset
            link.
          </p>
          <Link
            to="/login"
            style={{
              display: 'inline-block',
              padding: '12px 24px',
              background: theme.colors.primary,
              color: theme.colors.backgroundSecondary,
              textDecoration: 'none',
              borderRadius: '6px',
              fontWeight: 600,
            }}
          >
            Back to Login
          </Link>
        </div>
      </div>
    );
  }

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
          Reset Password
        </h1>
        <p
          style={{
            marginBottom: '32px',
            color: theme.colors.textSecondary,
            fontSize: '14px',
          }}
        >
          Enter your email and we'll send you a reset link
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
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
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
              marginBottom: '16px',
            }}
          >
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>

        <div
          style={{
            textAlign: 'center',
            fontSize: '14px',
            color: theme.colors.textSecondary,
          }}
        >
          Remember your password?{' '}
          <Link
            to="/login"
            style={{
              color: theme.colors.primary,
              textDecoration: 'none',
              fontWeight: 600,
            }}
          >
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
