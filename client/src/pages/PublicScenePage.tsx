import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTheme } from '../contexts/ThemeContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

interface PublicSceneData {
  scene: {
    title: string;
    text: string;
    tags: {
      characters: string[];
      locations: string[];
      tones: string[];
    };
  };
  project: {
    title: string;
  };
  author: {
    name: string;
    username: string;
  };
}

export function PublicScenePage() {
  const { username, projectSlug, sceneSlug } = useParams<{
    username: string;
    projectSlug: string;
    sceneSlug: string;
  }>();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [data, setData] = useState<PublicSceneData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadScene() {
      try {
        const response = await fetch(
          `${API_URL}/scenes/public/${username}/${projectSlug}/${sceneSlug}`
        );

        if (!response.ok) {
          if (response.status === 404) {
            setError('Scene not found or not public');
          } else {
            setError('Failed to load scene');
          }
          setLoading(false);
          return;
        }

        const sceneData = await response.json();
        setData(sceneData);
        setLoading(false);
      } catch (err) {
        console.error('Failed to load public scene:', err);
        setError('Failed to load scene');
        setLoading(false);
      }
    }

    loadScene();
  }, [username, projectSlug, sceneSlug]);

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          background: theme.colors.background,
          color: theme.colors.text,
        }}
      >
        Loading...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          background: theme.colors.background,
          color: theme.colors.text,
          padding: 32,
        }}
      >
        <h1 style={{ fontSize: 48, margin: 0 }}>404</h1>
        <p style={{ fontSize: 18, marginTop: 16 }}>{error}</p>
        <button
          onClick={() => navigate('/')}
          style={{
            marginTop: 24,
            padding: '12px 24px',
            background: theme.colors.primary,
            color: theme.colors.text,
            border: 'none',
            borderRadius: 8,
            fontSize: 16,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Go Home
        </button>
      </div>
    );
  }

  const pageTitle = `${data.scene.title || 'Untitled Scene'} - ${
    data.project.title
  }`;
  const pageDescription = data.scene.text
    ? data.scene.text.substring(0, 200) +
      (data.scene.text.length > 200 ? '...' : '')
    : 'A scene from DraftDrop';
  const pageUrl = `https://draftdrop.app/public/${username}/${projectSlug}/${sceneSlug}`;

  return (
    <>
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="article" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta
          property="og:image"
          content="https://draftdrop.app/og-image.png"
        />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="article:author" content={data.author.name} />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content={pageUrl} />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
        <meta
          name="twitter:image"
          content="https://draftdrop.app/og-image.png"
        />
      </Helmet>

      <div
        style={{
          minHeight: '100vh',
          background: theme.colors.background,
          color: theme.colors.text,
          padding: '64px 32px',
        }}
      >
        <div
          style={{
            maxWidth: 800,
            margin: '0 auto',
          }}
        >
          {/* Header */}
          <div style={{ marginBottom: 48 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 16,
                fontSize: 14,
                color: theme.colors.textSecondary,
              }}
            >
              <span>{data.author.name}</span>
              <span>•</span>
              <span>{data.project.title}</span>
            </div>
            <h1
              style={{
                fontSize: 48,
                fontWeight: 700,
                margin: 0,
                color: theme.colors.text,
              }}
            >
              {data.scene.title || 'Untitled Scene'}
            </h1>
            {(data.scene.tags.characters.length > 0 ||
              data.scene.tags.locations.length > 0 ||
              data.scene.tags.tones.length > 0) && (
              <div
                style={{
                  marginTop: 24,
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 8,
                }}
              >
                {data.scene.tags.characters.map((char) => (
                  <span
                    key={char}
                    style={{
                      padding: '4px 12px',
                      background: theme.colors.backgroundSecondary,
                      borderRadius: 16,
                      fontSize: 14,
                      color: theme.colors.textSecondary,
                    }}
                  >
                    👤 {char}
                  </span>
                ))}
                {data.scene.tags.locations.map((loc) => (
                  <span
                    key={loc}
                    style={{
                      padding: '4px 12px',
                      background: theme.colors.backgroundSecondary,
                      borderRadius: 16,
                      fontSize: 14,
                      color: theme.colors.textSecondary,
                    }}
                  >
                    📍 {loc}
                  </span>
                ))}
                {data.scene.tags.tones.map((tone) => (
                  <span
                    key={tone}
                    style={{
                      padding: '4px 12px',
                      background: theme.colors.backgroundSecondary,
                      borderRadius: 16,
                      fontSize: 14,
                      color: theme.colors.textSecondary,
                    }}
                  >
                    ✨ {tone}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Scene Text */}
          <div
            style={{
              fontSize: 18,
              lineHeight: 1.8,
              color: theme.colors.text,
              marginBottom: 48,
            }}
            dangerouslySetInnerHTML={{
              __html:
                data.scene.text || '<p>This scene has no content yet.</p>',
            }}
          />

          {/* Footer */}
          <div
            style={{
              borderTop: `1px solid ${theme.colors.border}`,
              paddingTop: 24,
              textAlign: 'center',
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: 14,
                color: theme.colors.textSecondary,
              }}
            >
              Written with{' '}
              <a
                href="/"
                style={{
                  color: theme.colors.primary,
                  textDecoration: 'none',
                  fontWeight: 600,
                }}
              >
                DraftDrop
              </a>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
