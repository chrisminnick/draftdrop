import React, { useState } from 'react';
import { type Scene } from '../db';
import { useTheme } from '../contexts/ThemeContext';

type SceneSettingsModalProps = {
  scene: Scene;
  onSave: (updates: Partial<Pick<Scene, 'title' | 'tags'>>) => void;
  onDelete: () => void;
  onClose: () => void;
};

export function SceneSettingsModal({
  scene,
  onSave,
  onDelete,
  onClose,
}: SceneSettingsModalProps) {
  const { theme } = useTheme();
  const [title, setTitle] = useState(scene.title || '');
  const [characters, setCharacters] = useState(
    scene.tags.characters.join(', ')
  );
  const [locations, setLocations] = useState(scene.tags.locations.join(', '));
  const [tones, setTones] = useState(scene.tags.tones.join(', '));
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSave = () => {
    onSave({
      title: title || undefined,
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
              color: theme.colors.text,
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
