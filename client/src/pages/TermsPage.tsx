import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { Footer } from '../components/Footer';

export function TermsPage() {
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
            Terms of Use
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
                Acceptance of Terms
              </h2>
              <p>
                By accessing and using DraftDrop, you agree to be bound by these
                Terms of Use. If you do not agree to these terms, please do not
                use the service.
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
                Permitted Use
              </h2>
              <p style={{ marginBottom: 12 }}>DraftDrop is designed for:</p>
              <ul style={{ marginLeft: 24, marginBottom: 12 }}>
                <li>Creative writing and story development</li>
                <li>Personal or professional content creation</li>
                <li>Organizing and managing writing projects</li>
                <li>Playing word games to generate creative ideas</li>
              </ul>
              <p>
                You may use DraftDrop for any lawful creative purpose consistent
                with these terms.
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
                Prohibited Content and Conduct
              </h2>
              <p style={{ marginBottom: 12 }}>
                You agree NOT to use DraftDrop to create, store, or share:
              </p>
              <ul style={{ marginLeft: 24, marginBottom: 12 }}>
                <li>
                  Illegal content or content that promotes illegal activities
                </li>
                <li>
                  Content that infringes on others' intellectual property rights
                </li>
                <li>
                  Malicious code, viruses, or content intended to harm others
                </li>
                <li>
                  Content that harasses, threatens, or harms individuals or
                  groups
                </li>
                <li>Spam, phishing attempts, or fraudulent content</li>
                <li>
                  Content that violates privacy rights or contains unauthorized
                  personal information
                </li>
                <li>
                  Content depicting or promoting child exploitation (strictly
                  prohibited)
                </li>
              </ul>
              <p>
                Violation of these prohibitions may result in immediate account
                termination and reporting to appropriate authorities.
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
                Your Content and Rights
              </h2>
              <p>
                You retain all ownership rights to the content you create in
                DraftDrop. By making content public, you grant DraftDrop a
                limited license to display and share that content as part of the
                service's functionality.
              </p>
              <p style={{ marginTop: 12 }}>
                You represent and warrant that you have the right to upload and
                share any content you post, and that your content does not
                violate any third-party rights.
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
                Account Responsibilities
              </h2>
              <p style={{ marginBottom: 12 }}>You are responsible for:</p>
              <ul style={{ marginLeft: 24, marginBottom: 12 }}>
                <li>
                  Maintaining the security and confidentiality of your account
                  credentials
                </li>
                <li>
                  All activities that occur under your account
                </li>
                <li>Notifying us immediately of any unauthorized access</li>
                <li>Providing accurate and current account information</li>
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
                Service Availability
              </h2>
              <p>
                DraftDrop is provided "as is" and we strive to keep the service
                available and reliable. However, we do not guarantee uninterrupted
                access and may need to suspend service for maintenance, updates,
                or unforeseen circumstances.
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
                Termination
              </h2>
              <p>
                We reserve the right to suspend or terminate accounts that
                violate these terms, engage in abusive behavior, or compromise
                the security or integrity of the service. You may also delete
                your account at any time through your profile settings.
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
                Disclaimer of Warranties
              </h2>
              <p>
                DraftDrop is provided without warranties of any kind, either
                express or implied. We do not warrant that the service will be
                error-free, secure, or uninterrupted. Use the service at your own
                risk.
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
                Limitation of Liability
              </h2>
              <p>
                To the maximum extent permitted by law, DraftDrop and its
                operators shall not be liable for any indirect, incidental,
                special, consequential, or punitive damages resulting from your
                use or inability to use the service.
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
                Changes to Terms
              </h2>
              <p>
                We may modify these terms from time to time. We will notify users
                of significant changes via email or through the app. Your
                continued use of DraftDrop after changes take effect constitutes
                acceptance of the new terms.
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
                Governing Law
              </h2>
              <p>
                These terms are governed by and construed in accordance with
                applicable laws. Any disputes shall be resolved in accordance
                with the dispute resolution procedures outlined in our full legal
                terms.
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
                If you have questions about these Terms of Use, please contact us
                at legal@draftdrop.app
              </p>
            </section>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
