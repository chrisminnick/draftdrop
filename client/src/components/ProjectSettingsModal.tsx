import React, { useState } from 'react';
import { type Project } from '../db';
import { useAppStore } from '../store';
import { WordPackSelector } from './WordPackSelector';

type ProjectSettingsModalProps = {
  project: Project;
  onSave: (
    updates: Partial<Pick<Project, 'title' | 'genre' | 'selectedWordPacks'>>
  ) => void;
  onDelete: () => void;
  onClose: () => void;
};

export function ProjectSettingsModal({
  project,
  onSave,
  onDelete,
  onClose,
}: ProjectSettingsModalProps) {
  const [title, setTitle] = useState(project.title);
  const [genre, setGenre] = useState(project.genre || '');
  const [selectedWordPacks, setSelectedWordPacks] = useState<string[]>(
    project.selectedWordPacks || []
  );
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { addCharacter, updateCharacter, deleteCharacter } = useAppStore();
  const [editingCharId, setEditingCharId] = useState<string | null>(null);
  const [editingCharName, setEditingCharName] = useState('');
  const [newCharacterName, setNewCharacterName] = useState('');

  const handleSave = () => {
    onSave({
      title,
      genre: genre || undefined,
      selectedWordPacks:
        selectedWordPacks.length > 0 ? selectedWordPacks : undefined,
    });
    onClose();
  };

  const handleDelete = () => {
    if (confirmDelete) {
      onDelete();
      onClose();
    }
  };

  const handleAddCharacter = async () => {
    if (newCharacterName.trim()) {
      await addCharacter(project.id, newCharacterName);
      setNewCharacterName('');
    }
  };

  const handleEditCharacter = (charId: string, currentName: string) => {
    setEditingCharId(charId);
    setEditingCharName(currentName);
  };

  const handleSaveCharacter = async () => {
    if (editingCharId && editingCharName.trim()) {
      await updateCharacter(project.id, editingCharId, editingCharName);
      setEditingCharId(null);
      setEditingCharName('');
    }
  };

  const handleDeleteCharacter = async (charId: string) => {
    if (project.cast.length > 1) {
      await deleteCharacter(project.id, charId);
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
        background: 'rgba(0, 0, 0, 0.8)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#1a1a1a',
          borderRadius: 12,
          padding: 32,
          width: '90%',
          maxWidth: 500,
          maxHeight: '90vh',
          overflowY: 'auto',
          border: '1px solid #333',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          style={{
            margin: 0,
            marginBottom: 24,
            fontSize: 24,
            fontWeight: 700,
            color: '#fff',
          }}
        >
          Project Settings
        </h2>

        <div style={{ marginBottom: 20 }}>
          <label
            style={{
              display: 'block',
              marginBottom: 8,
              fontSize: 14,
              fontWeight: 600,
              color: '#fff',
            }}
          >
            Project Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{
              width: '100%',
              padding: '12px',
              background: '#0a0a0a',
              border: '1px solid #333',
              borderRadius: 8,
              color: '#fff',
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
              color: '#fff',
            }}
          >
            Genre (optional)
          </label>
          <input
            type="text"
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            placeholder="e.g., Science Fiction, Mystery"
            style={{
              width: '100%',
              padding: '12px',
              background: '#0a0a0a',
              border: '1px solid #333',
              borderRadius: 8,
              color: '#fff',
              fontSize: 16,
            }}
          />
        </div>

        {/* Characters Section */}
        <div style={{ marginBottom: 32 }}>
          <label
            style={{
              display: 'block',
              marginBottom: 8,
              fontSize: 14,
              fontWeight: 600,
              color: '#fff',
            }}
          >
            Characters
          </label>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              marginBottom: 12,
            }}
          >
            {project.cast.map((character) => (
              <div
                key={character.id}
                style={{
                  display: 'flex',
                  gap: 8,
                  alignItems: 'center',
                }}
              >
                {editingCharId === character.id ? (
                  <>
                    <input
                      type="text"
                      value={editingCharName}
                      onChange={(e) => setEditingCharName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveCharacter();
                        if (e.key === 'Escape') {
                          setEditingCharId(null);
                          setEditingCharName('');
                        }
                      }}
                      autoFocus
                      style={{
                        flex: 1,
                        padding: '8px 12px',
                        background: '#0a0a0a',
                        border: '1px solid #1766A3',
                        borderRadius: 6,
                        color: '#fff',
                        fontSize: 14,
                      }}
                    />
                    <button
                      onClick={handleSaveCharacter}
                      style={{
                        padding: '8px 12px',
                        background: '#1766A3',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 6,
                        fontSize: 12,
                        cursor: 'pointer',
                      }}
                    >
                      ✓
                    </button>
                    <button
                      onClick={() => {
                        setEditingCharId(null);
                        setEditingCharName('');
                      }}
                      style={{
                        padding: '8px 12px',
                        background: '#333',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 6,
                        fontSize: 12,
                        cursor: 'pointer',
                      }}
                    >
                      ✕
                    </button>
                  </>
                ) : (
                  <>
                    <div
                      style={{
                        flex: 1,
                        padding: '8px 12px',
                        background: '#0a0a0a',
                        border: '1px solid #333',
                        borderRadius: 6,
                        color: '#fff',
                        fontSize: 14,
                      }}
                    >
                      {character.name}
                    </div>
                    <button
                      onClick={() =>
                        handleEditCharacter(character.id, character.name)
                      }
                      style={{
                        padding: '8px 12px',
                        background: '#333',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 6,
                        fontSize: 12,
                        cursor: 'pointer',
                      }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteCharacter(character.id)}
                      disabled={project.cast.length <= 1}
                      style={{
                        padding: '8px 12px',
                        background:
                          project.cast.length > 1 ? '#ef4444' : '#333',
                        color: project.cast.length > 1 ? '#fff' : '#666',
                        border: 'none',
                        borderRadius: 6,
                        fontSize: 12,
                        cursor:
                          project.cast.length > 1 ? 'pointer' : 'not-allowed',
                      }}
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>

          {/* Add new character */}
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              value={newCharacterName}
              onChange={(e) => setNewCharacterName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddCharacter();
              }}
              placeholder="New character name"
              style={{
                flex: 1,
                padding: '8px 12px',
                background: '#0a0a0a',
                border: '1px solid #333',
                borderRadius: 6,
                color: '#fff',
                fontSize: 14,
              }}
            />
            <button
              onClick={handleAddCharacter}
              style={{
                padding: '8px 16px',
                background: '#1766A3',
                color: '#fff',
                border: 'none',
                borderRadius: 6,
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              + Add
            </button>
          </div>
        </div>

        {/* Word Packs */}
        <WordPackSelector
          selectedPacks={selectedWordPacks}
          onChange={setSelectedWordPacks}
        />

        <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
          <button
            onClick={handleSave}
            style={{
              flex: 1,
              padding: '12px',
              background: '#1766A3',
              color: '#fff',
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
              background: '#1766A3',
              color: '#fff',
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
            borderTop: '1px solid #333',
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
              color: '#999',
            }}
          >
            Deleting this project will permanently remove all scenes and cards.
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
              Delete Project
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={handleDelete}
                style={{
                  padding: '12px 20px',
                  background: '#ef4444',
                  color: '#fff',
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
                  background: '#333',
                  color: '#fff',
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
