import React from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { SiteNav } from '../components/SiteNav';
import { Footer } from '../components/Footer';

export function HelpPage() {
  const { theme } = useTheme();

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
      <SiteNav />
      <div style={{ flex: 1, padding: '64px 32px' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <h1
            style={{
              fontSize: 48,
              fontWeight: 700,
              marginBottom: 24,
              color: theme.colors.text,
            }}
          >
            Help & Documentation
          </h1>

          <section style={{ marginBottom: 48 }}>
            <h2
              style={{
                fontSize: 32,
                fontWeight: 600,
                marginBottom: 16,
                color: theme.colors.text,
              }}
            >
              Getting Started
            </h2>
            <p style={{ fontSize: 18, lineHeight: 1.8, marginBottom: 16 }}>
              DraftDrop is a creative writing app that combines traditional
              writing tools with gamified word generation. Here's how to get
              started:
            </p>
            <ol style={{ fontSize: 18, lineHeight: 1.8, paddingLeft: 24 }}>
              <li style={{ marginBottom: 12 }}>
                <strong>Create a Project:</strong> Start by creating a new
                project for your story, novel, or creative work.
              </li>
              <li style={{ marginBottom: 12 }}>
                <strong>Write Scenes:</strong> Each project contains scenes
                where you write your content. Use the Write tab to compose your
                story.
              </li>
              <li style={{ marginBottom: 12 }}>
                <strong>Play Falling Words:</strong> When you need inspiration,
                play the Falling Words game to generate creative word
                combinations that appear in your scene.
              </li>
              <li style={{ marginBottom: 12 }}>
                <strong>Organize with Cards:</strong> Use the Inbox to collect
                and organize ideas, characters, and plot points.
              </li>
            </ol>
          </section>

          <section style={{ marginBottom: 48 }}>
            <h2
              style={{
                fontSize: 32,
                fontWeight: 600,
                marginBottom: 16,
                color: theme.colors.text,
              }}
            >
              Features
            </h2>

            <h3 style={{ fontSize: 24, fontWeight: 600, marginBottom: 12 }}>
              Falling Words Game
            </h3>
            <p style={{ fontSize: 18, lineHeight: 1.8, marginBottom: 24 }}>
              A fun word-catching game that generates creative combinations.
              Words you catch are automatically added to your active scene,
              helping overcome writer's block.
            </p>

            <h3 style={{ fontSize: 24, fontWeight: 600, marginBottom: 12 }}>
              Scene Management
            </h3>
            <p style={{ fontSize: 18, lineHeight: 1.8, marginBottom: 24 }}>
              Organize your writing into scenes. Set titles, tags (characters,
              locations, tones), and control visibility. Public scenes can be
              published and shared on social media.
            </p>

            <h3 style={{ fontSize: 24, fontWeight: 600, marginBottom: 12 }}>
              Rich Text Editor
            </h3>
            <p style={{ fontSize: 18, lineHeight: 1.8, marginBottom: 24 }}>
              Write with formatting support including bold, italic, and
              paragraph styles. Your formatting is preserved when you publish
              scenes.
            </p>

            <h3 style={{ fontSize: 24, fontWeight: 600, marginBottom: 12 }}>
              Public Sharing
            </h3>
            <p style={{ fontSize: 18, lineHeight: 1.8, marginBottom: 24 }}>
              Set scenes to Public, publish them to generate a static page, and
              share on Facebook, LinkedIn, or Bluesky with proper preview images
              and metadata.
            </p>
          </section>

          <section style={{ marginBottom: 48 }}>
            <h2
              style={{
                fontSize: 32,
                fontWeight: 600,
                marginBottom: 16,
                color: theme.colors.text,
              }}
            >
              Keyboard Shortcuts
            </h2>
            <ul style={{ fontSize: 18, lineHeight: 1.8, paddingLeft: 24 }}>
              <li style={{ marginBottom: 12 }}>
                <strong>Ctrl+S / Cmd+S:</strong> Save current scene
              </li>
              <li style={{ marginBottom: 12 }}>
                <strong>Ctrl+B / Cmd+B:</strong> Bold text
              </li>
              <li style={{ marginBottom: 12 }}>
                <strong>Ctrl+I / Cmd+I:</strong> Italic text
              </li>
            </ul>
          </section>

          <section style={{ marginBottom: 48 }}>
            <h2
              style={{
                fontSize: 32,
                fontWeight: 600,
                marginBottom: 16,
                color: theme.colors.text,
              }}
            >
              Need More Help?
            </h2>
            <p style={{ fontSize: 18, lineHeight: 1.8, marginBottom: 16 }}>
              If you have questions or need support, please contact us at{' '}
              <a
                href="mailto:support@draftdrop.app"
                style={{
                  color: theme.colors.primary,
                  textDecoration: 'none',
                  fontWeight: 600,
                }}
              >
                support@draftdrop.app
              </a>
            </p>
          </section>
        </div>
      </div>
      <Footer />
    </div>
  );
}
