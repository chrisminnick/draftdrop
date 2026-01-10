import React, { useState } from 'react';
import { type Scene } from '../db';
import { useTheme } from '../contexts/ThemeContext';
import { FacebookIcon, LinkedinIcon, BlueskyIcon } from 'react-share';

type SceneSettingsModalProps = {
  scene: Scene;
  onSave: (
    updates: Partial<Pick<Scene, 'title' | 'tags' | 'isPublic'>>
  ) => void;
  onDelete: () => void;
  onClose: () => void;
  username?: string;
  projectSlug?: string;
  projectTitle?: string;
};

export function SceneSettingsModal({
  scene,
  onSave,
  onDelete,
  onClose,
  username,
  projectSlug,
  projectTitle,
}: SceneSettingsModalProps) {
  const { theme } = useTheme();
  const [title, setTitle] = useState(scene.title || '');
  const [isPublic, setIsPublic] = useState(scene.isPublic || false);
  const [characters, setCharacters] = useState(
    scene.tags.characters.join(', ')
  );
  const [locations, setLocations] = useState(scene.tags.locations.join(', '));
  const [tones, setTones] = useState(scene.tags.tones.join(', '));
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [lastPublishedContent, setLastPublishedContent] = useState<
    string | null
  >(null);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

  // Check if content has changed since last publish
  const hasContentChanged =
    lastPublishedContent !== null && scene.text !== lastPublishedContent;
  const isPublished = lastPublishedContent !== null && !hasContentChanged;

  const handleSave = () => {
    onSave({
      title: title || undefined,
      isPublic,
      tags: {
        characters: characters
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        locations: locations
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        tones: tones
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      },
    });
    onClose();
  };

  const handleDelete = () => {
    if (confirmDelete) {
      onDelete();
      onClose();
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    setPublishError(null);

    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/scenes/${scene.id}/publish`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to publish scene');
      }

      // Success - track the published content
      setLastPublishedContent(scene.text);
      setPublishing(false);
    } catch (err) {
      console.error('Failed to publish scene:', err);
      setPublishError(err instanceof Error ? err.message : 'Failed to publish');
      setPublishing(false);
    }
  };

  // Prepare share content
  const sceneSlug =
    scene.slug ||
    (scene.title || 'untitled')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') ||
    'untitled';

  // Generate projectSlug from title if not provided (for projects created before slug feature)
  const effectiveProjectSlug =
    projectSlug ||
    (projectTitle
      ? projectTitle
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '') || 'untitled'
      : '');

  const publicUrl =
    isPublic && username && effectiveProjectSlug
      ? `https://draftdrop.app/public/${username}/${effectiveProjectSlug}/${sceneSlug}`
      : '';

  const sceneTitle = title || 'Untitled Scene';
  const scenePreview = scene.text
    ? scene.text.substring(0, 150) + (scene.text.length > 150 ? '...' : '')
    : '';
  const blueskyShareText =
    projectTitle && sceneTitle
      ? `${sceneTitle} - ${projectTitle}\n\n${scenePreview}\n\n${publicUrl}\n\n#DraftDrop #Writing`
      : `Check out my scene\n\n${publicUrl}\n\n#DraftDrop #Writing`;

  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    publicUrl
  )}`;
  const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    publicUrl
  )}`;
  const blueskyUrl = `https://bsky.app/intent/compose?text=${encodeURIComponent(
    blueskyShareText
  )}`;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: theme.colors.overlay,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: theme.colors.background,
          borderRadius: 12,
          padding: 32,
          width: '90%',
          maxWidth: 500,
          border: `1px solid ${theme.colors.border}`,
          maxHeight: '90vh',
          overflowY: 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          style={{
            margin: 0,
            marginBottom: 24,
            fontSize: 24,
            fontWeight: 700,
            color: theme.colors.text,
          }}
        >
          Scene Settings
        </h2>

        <div style={{ marginBottom: 20 }}>
          <label
            style={{
              display: 'block',
              marginBottom: 8,
              fontSize: 14,
              fontWeight: 600,
              color: theme.colors.text,
            }}
          >
            Scene Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Optional"
            style={{
              width: '100%',
              padding: '12px',
              background: theme.colors.backgroundSecondary,
              border: `1px solid ${theme.colors.border}`,
              borderRadius: 8,
              color: theme.colors.text,
              fontSize: 16,
            }}
          />
        </div>

        <div style={{ marginBottom: 20 }}>
          <label
            style={{
              display: 'block',
              marginBottom: 8,
              fontSize: 14,
              fontWeight: 600,
              color: theme.colors.text,
            }}
          >
            Visibility
          </label>
          <select
            value={isPublic ? 'public' : 'private'}
            onChange={(e) => setIsPublic(e.target.value === 'public')}
            style={{
              width: '100%',
              padding: '12px',
              background: theme.colors.backgroundSecondary,
              border: `1px solid ${theme.colors.border}`,
              borderRadius: 8,
              color: theme.colors.text,
              fontSize: 16,
              cursor: 'pointer',
            }}
          >
            <option value="private">Private</option>
            <option value="public">Public</option>
          </select>
          {isPublic && (
            <p
              style={{
                margin: '8px 0 0 0',
                fontSize: 12,
                color: theme.colors.textSecondary,
              }}
            >
              This scene will be viewable by anyone with the link
            </p>
          )}
        </div>

        <div style={{ marginBottom: 20 }}>
          <label
            style={{
              display: 'block',
              marginBottom: 8,
              fontSize: 14,
              fontWeight: 600,
              color: theme.colors.text,
            }}
          >
            Characters
          </label>
          <input
            type="text"
            value={characters}
            onChange={(e) => setCharacters(e.target.value)}
            placeholder="Comma-separated, e.g., Alice, Bob"
            style={{
              width: '100%',
              padding: '12px',
              background: theme.colors.backgroundSecondary,
              border: `1px solid ${theme.colors.border}`,
              borderRadius: 8,
              color: theme.colors.text,
              fontSize: 16,
            }}
          />
        </div>

        <div style={{ marginBottom: 20 }}>
          <label
            style={{
              display: 'block',
              marginBottom: 8,
              fontSize: 14,
              fontWeight: 600,
              color: theme.colors.text,
            }}
          >
            Locations
          </label>
          <input
            type="text"
            value={locations}
            onChange={(e) => setLocations(e.target.value)}
            placeholder="Comma-separated, e.g., Forest, Cave"
            style={{
              width: '100%',
              padding: '12px',
              background: theme.colors.backgroundSecondary,
              border: `1px solid ${theme.colors.border}`,
              borderRadius: 8,
              color: theme.colors.text,
              fontSize: 16,
            }}
          />
        </div>

        <div style={{ marginBottom: 32 }}>
          <label
            style={{
              display: 'block',
              marginBottom: 8,
              fontSize: 14,
              fontWeight: 600,
              color: theme.colors.text,
            }}
          >
            Tones
          </label>
          <input
            type="text"
            value={tones}
            onChange={(e) => setTones(e.target.value)}
            placeholder="Comma-separated, e.g., Dark, Mysterious"
            style={{
              width: '100%',
              padding: '12px',
              background: theme.colors.backgroundSecondary,
              border: `1px solid ${theme.colors.border}`,
              borderRadius: 8,
              color: theme.colors.text,
              fontSize: 16,
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
          <button
            onClick={handleSave}
            style={{
              flex: 1,
              padding: '12px',
              background: theme.colors.primary,
              color: '#ffffff',
              border: 'none',
              borderRadius: 8,
              fontSize: 16,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Save Changes
          </button>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: '12px',
              background: theme.colors.border,
              color: theme.colors.text,
              border: 'none',
              borderRadius: 8,
              fontSize: 16,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
        </div>

        {/* Social Sharing Section - Only show when public */}
        {isPublic && (
          <div
            style={{
              borderTop: `1px solid ${theme.colors.border}`,
              paddingTop: 24,
              marginBottom: 24,
            }}
          >
            <h3
              style={{
                margin: 0,
                marginBottom: 12,
                fontSize: 18,
                fontWeight: 600,
                color: theme.colors.text,
              }}
            >
              Share Scene
            </h3>
            {publicUrl ? (
              <>
                <p
                  style={{
                    margin: 0,
                    marginBottom: 16,
                    fontSize: 14,
                    color: theme.colors.textSecondary,
                  }}
                >
                  Click Publish to generate a static page for sharing. This
                  improves social media previews and SEO.
                </p>

                <button
                  onClick={handlePublish}
                  disabled={publishing || isPublished}
                  style={{
                    width: '100%',
                    padding: '12px',
                    marginBottom: 16,
                    background: isPublished
                      ? theme.colors.success
                      : publishing
                      ? theme.colors.border
                      : theme.colors.primary,
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: 8,
                    fontSize: 16,
                    fontWeight: 600,
                    cursor:
                      publishing || isPublished ? 'not-allowed' : 'pointer',
                    opacity: publishing || isPublished ? 0.7 : 1,
                  }}
                >
                  {publishing
                    ? 'Publishing...'
                    : isPublished
                    ? '✓ Published!'
                    : '🚀 Publish Scene'}
                </button>

                {publishError && (
                  <p
                    style={{
                      margin: '0 0 16px 0',
                      padding: 12,
                      background: theme.colors.errorBackground,
                      color: theme.colors.error,
                      borderRadius: 6,
                      fontSize: 14,
                    }}
                  >
                    {publishError}
                  </p>
                )}

                <div
                  style={{
                    display: 'flex',
                    gap: 8,
                    flexWrap: 'wrap',
                    alignItems: 'center',
                  }}
                >
                  <button
                    onClick={copyToClipboard}
                    title="Copy link"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '8px 16px',
                      background: linkCopied
                        ? theme.colors.success
                        : theme.colors.backgroundSecondary,
                      color: theme.colors.text,
                      border: `1px solid ${theme.colors.border}`,
                      borderRadius: 20,
                      fontSize: 14,
                      fontWeight: 500,
                      cursor: 'pointer',
                      transition: 'background 0.2s',
                    }}
                  >
                    {linkCopied ? '✓ Copied!' : '🔗 Copy Link'}
                  </button>

                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Share on Facebook"
                    style={{
                      display: 'inline-block',
                      cursor: 'pointer',
                      textDecoration: 'none',
                    }}
                  >
                    <FacebookIcon size={40} round />
                  </a>

                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Share on LinkedIn"
                    style={{
                      display: 'inline-block',
                      cursor: 'pointer',
                      textDecoration: 'none',
                    }}
                  >
                    <LinkedinIcon size={40} round />
                  </a>

                  <a
                    href={blueskyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Share on Bluesky"
                    style={{
                      display: 'inline-block',
                      cursor: 'pointer',
                      textDecoration: 'none',
                    }}
                  >
                    <BlueskyIcon size={40} round />
                  </a>
                </div>
              </>
            ) : !username ? (
              <p
                style={{
                  margin: 0,
                  fontSize: 14,
                  color: theme.colors.textSecondary,
                }}
              >
                You need to set a username in your{' '}
                <a
                  href="/profile"
                  style={{
                    color: theme.colors.primary,
                    textDecoration: 'underline',
                  }}
                >
                  profile settings
                </a>{' '}
                before you can share scenes.
              </p>
            ) : !projectTitle ? (
              <p
                style={{
                  margin: 0,
                  fontSize: 14,
                  color: theme.colors.textSecondary,
                }}
              >
                Please add a project title in project settings before sharing
                scenes.
              </p>
            ) : (
              <p
                style={{
                  margin: 0,
                  fontSize: 14,
                  color: theme.colors.textSecondary,
                }}
              >
                Save your changes first to enable sharing.
              </p>
            )}
          </div>
        )}

        <div
          style={{
            borderTop: `1px solid ${theme.colors.border}`,
            paddingTop: 24,
          }}
        >
          <h3
            style={{
              margin: 0,
              marginBottom: 12,
              fontSize: 18,
              fontWeight: 600,
              color: '#ef4444',
            }}
          >
            Danger Zone
          </h3>
          <p
            style={{
              margin: 0,
              marginBottom: 16,
              fontSize: 14,
              color: theme.colors.textSecondary,
            }}
          >
            Deleting this scene will permanently remove it and all its content.
            This action cannot be undone.
          </p>
          {!confirmDelete ? (
            <button
              onClick={() => setConfirmDelete(true)}
              style={{
                padding: '12px 20px',
                background: 'transparent',
                color: '#ef4444',
                border: '1px solid #ef4444',
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Delete Scene
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={handleDelete}
                style={{
                  padding: '12px 20px',
                  background: '#ef4444',
                  color: theme.colors.text,
                  border: 'none',
                  borderRadius: 8,
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Confirm Delete
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                style={{
                  padding: '12px 20px',
                  background: theme.colors.border,
                  color: theme.colors.text,
                  border: 'none',
                  borderRadius: 8,
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
