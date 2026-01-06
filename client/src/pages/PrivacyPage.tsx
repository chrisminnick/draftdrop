import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { Footer } from '../components/Footer';

export function PrivacyPage() {
  const { theme } = useTheme();
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: '100vh',
        background: theme.colors.background,
        color: theme.colors.text,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ flex: 1, padding: '64px 32px' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <button
            onClick={() => navigate(-1)}
            style={{
              marginBottom: 32,
              padding: '8px 16px',
              background: 'transparent',
              color: theme.colors.textSecondary,
              border: `1px solid ${theme.colors.border}`,
              borderRadius: 6,
              fontSize: 14,
              cursor: 'pointer',
            }}
          >
            ← Back
          </button>

          <h1
            style={{
              fontSize: 48,
              fontWeight: 700,
              marginBottom: 16,
              color: theme.colors.text,
            }}
          >
            Privacy Policy
          </h1>

          <p
            style={{
              fontSize: 14,
              color: theme.colors.textSecondary,
              marginBottom: 48,
            }}
          >
            Last updated: January 6, 2026
          </p>

          <div
            style={{
              fontSize: 16,
              lineHeight: 1.8,
              color: theme.colors.text,
            }}
          >
            <section style={{ marginBottom: 32 }}>
              <h2
                style={{
                  fontSize: 24,
                  fontWeight: 600,
                  marginBottom: 16,
                }}
              >
                Your Data is Yours
              </h2>
              <p>
                At DraftDrop, we believe your creative work belongs to you. All
                content you create, including your projects, scenes, and game
                data, is owned by you and remains your property.
              </p>
            </section>

            <section style={{ marginBottom: 32 }}>
              <h2
                style={{
                  fontSize: 24,
                  fontWeight: 600,
                  marginBottom: 16,
                }}
              >
                Information We Collect
              </h2>
              <p style={{ marginBottom: 12 }}>
                To provide the DraftDrop service, we collect:
              </p>
              <ul style={{ marginLeft: 24, marginBottom: 12 }}>
                <li>
                  <strong>Account Information:</strong> Email address, name, and
                  username you provide when registering
                </li>
                <li>
                  <strong>Content:</strong> Projects, scenes, cards, and other
                  creative content you create within the app
                </li>
                <li>
                  <strong>Usage Data:</strong> Basic information about how you
                  use the service to improve functionality
                </li>
              </ul>
            </section>

            <section style={{ marginBottom: 32 }}>
              <h2
                style={{
                  fontSize: 24,
                  fontWeight: 600,
                  marginBottom: 16,
                }}
              >
                How We Use Your Information
              </h2>
              <p style={{ marginBottom: 12 }}>We use your information to:</p>
              <ul style={{ marginLeft: 24, marginBottom: 12 }}>
                <li>Provide and maintain the DraftDrop service</li>
                <li>Authenticate your account and protect your data</li>
                <li>Send important service-related communications</li>
                <li>Improve and develop new features</li>
              </ul>
            </section>

            <section style={{ marginBottom: 32 }}>
              <h2
                style={{
                  fontSize: 24,
                  fontWeight: 600,
                  marginBottom: 16,
                }}
              >
                We Don't Share Your Information
              </h2>
              <p>
                We do not sell, rent, or share your personal information or
                creative content with third parties for marketing purposes. Your
                data is stored securely and is only accessible to you and our
                essential service infrastructure.
              </p>
              <p style={{ marginTop: 12 }}>
                The only exceptions are:
              </p>
              <ul style={{ marginLeft: 24, marginTop: 12 }}>
                <li>When you explicitly choose to make content public</li>
                <li>
                  If required by law or to protect our legal rights
                </li>
                <li>
                  To trusted service providers who help operate our
                  infrastructure (under strict confidentiality agreements)
                </li>
              </ul>
            </section>

            <section style={{ marginBottom: 32 }}>
              <h2
                style={{
                  fontSize: 24,
                  fontWeight: 600,
                  marginBottom: 16,
                }}
              >
                Data Security
              </h2>
              <p>
                We implement industry-standard security measures to protect your
                data, including encryption, secure authentication, and regular
                security updates. While no system is 100% secure, we take data
                protection seriously.
              </p>
            </section>

            <section style={{ marginBottom: 32 }}>
              <h2
                style={{
                  fontSize: 24,
                  fontWeight: 600,
                  marginBottom: 16,
                }}
              >
                Your Rights
              </h2>
              <p style={{ marginBottom: 12 }}>You have the right to:</p>
              <ul style={{ marginLeft: 24, marginBottom: 12 }}>
                <li>Access your personal data at any time</li>
                <li>Update or correct your information</li>
                <li>Delete your account and associated data</li>
                <li>Export your creative content</li>
                <li>Control the visibility of your scenes (public/private)</li>
              </ul>
            </section>

            <section style={{ marginBottom: 32 }}>
              <h2
                style={{
                  fontSize: 24,
                  fontWeight: 600,
                  marginBottom: 16,
                }}
              >
                Cookies and Tracking
              </h2>
              <p>
                We use minimal cookies and local storage to maintain your login
                session and app preferences. We do not use third-party tracking
                or advertising cookies.
              </p>
            </section>

            <section style={{ marginBottom: 32 }}>
              <h2
                style={{
                  fontSize: 24,
                  fontWeight: 600,
                  marginBottom: 16,
                }}
              >
                Changes to This Policy
              </h2>
              <p>
                We may update this privacy policy from time to time. We will
                notify users of significant changes via email or through the app.
                Continued use of DraftDrop after changes constitutes acceptance
                of the updated policy.
              </p>
            </section>

            <section style={{ marginBottom: 32 }}>
              <h2
                style={{
                  fontSize: 24,
                  fontWeight: 600,
                  marginBottom: 16,
                }}
              >
                Contact Us
              </h2>
              <p>
                If you have questions about this privacy policy or your data,
                please contact us at privacy@draftdrop.app
              </p>
            </section>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
