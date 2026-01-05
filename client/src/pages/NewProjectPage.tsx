import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { WordPackSelector } from '../components/WordPackSelector';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export function NewProjectPage() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const { theme } = useTheme();
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('');
  const [characters, setCharacters] = useState(['', '']);
  const [selectedWordPacks, setSelectedWordPacks] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);

  const handleAddCharacter = () => {
    setCharacters([...characters, '']);
  };

  const handleRemoveCharacter = (index: number) => {
    if (characters.length > 2) {
      setCharacters(characters.filter((_, i) => i !== index));
    }
  };

  const handleCharacterChange = (index: number, value: string) => {
    const updated = [...characters];
    updated[index] = value;
    setCharacters(updated);
  };

  const handleCreate = async () => {
    if (creating || !token) return;

    const validCharacters = characters.filter((c) => c.trim());
    if (validCharacters.length < 2) {
      alert('Please add at least 2 characters');
      return;
    }

    setCreating(true);

    try {
      const response = await fetch(`${API_URL}/projects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: title.trim() || 'Untitled Project',
          genre: genre.trim(),
          cast: validCharacters.map((name) => ({
            id: `char-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            name: name.trim(),
          })),
        }),
      });

      if (response.ok) {
        const data = await response.json();
        navigate(`/project/${data.project._id}/play`);
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to create project');
        setCreating(false);
      }
    } catch (error) {
      console.error('Failed to create project:', error);
      alert('Failed to create project. Please try again.');
      setCreating(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: theme.colors.background,
        color: theme.colors.text,
        padding: '40px 20px',
      }}
    >
      <div style={{ maxWidth: 600, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <button
            onClick={() => navigate('/')}
            style={{
              background: 'none',
              border: 'none',
              color: theme.colors.primary,
              fontSize: 14,
              cursor: 'pointer',
              padding: 0,
              marginBottom: 24,
            }}
          >
            ← Back to Projects
          </button>
          <h1 style={{ fontSize: 32, fontWeight: 700, margin: 0 }}>
            New Project
          </h1>
          <p style={{ fontSize: 14, opacity: 0.6, marginTop: 8 }}>
            Set up your project to start playing
          </p>
        </div>

        {/* Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
          {/* Title */}
          <div>
            <label
              style={{
                display: 'block',
                fontSize: 14,
                fontWeight: 600,
                marginBottom: 8,
                opacity: 0.8,
              }}
            >
              Project Title (optional)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="My Novel"
              style={{
                width: '100%',
                padding: '12px 16px',
                background: theme.colors.backgroundSecondary,
                border: `2px solid ${theme.colors.border}`,
                borderRadius: 8,
                color: theme.colors.text,
                fontSize: 16,
                outline: 'none',
              }}
              onFocus={(e) =>
                (e.currentTarget.style.borderColor = theme.colors.primary)
              }
              onBlur={(e) =>
                (e.currentTarget.style.borderColor = theme.colors.border)
              }
            />
          </div>

          {/* Genre */}
          <div>
            <label
              style={{
                display: 'block',
                fontSize: 14,
                fontWeight: 600,
                marginBottom: 8,
                opacity: 0.8,
              }}
            >
              Genre (optional)
            </label>
            <input
              type="text"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              placeholder="Fantasy, Thriller, Romance, etc."
              style={{
                width: '100%',
                padding: '12px 16px',
                background: theme.colors.backgroundSecondary,
                border: `2px solid ${theme.colors.border}`,
                borderRadius: 8,
                color: theme.colors.text,
                fontSize: 16,
                outline: 'none',
              }}
              onFocus={(e) =>
                (e.currentTarget.style.borderColor = theme.colors.primary)
              }
              onBlur={(e) =>
                (e.currentTarget.style.borderColor = theme.colors.border)
              }
            />
          </div>

          {/* Characters */}
          <div>
            <label
              style={{
                display: 'block',
                fontSize: 14,
                fontWeight: 600,
                marginBottom: 8,
                opacity: 0.8,
              }}
            >
              Characters (at least 2 required)
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {characters.map((char, index) => (
                <div key={index} style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="text"
                    value={char}
                    onChange={(e) =>
                      handleCharacterChange(index, e.target.value)
                    }
                    placeholder={`Character ${index + 1}`}
                    style={{
                      flex: 1,
                      padding: '12px 16px',
                      background: theme.colors.backgroundSecondary,
                      border: `2px solid ${theme.colors.border}`,
                      borderRadius: 8,
                      color: theme.colors.text,
                      fontSize: 16,
                      outline: 'none',
                    }}
                    onFocus={(e) =>
                      (e.currentTarget.style.borderColor = theme.colors.primary)
                    }
                    onBlur={(e) =>
                      (e.currentTarget.style.borderColor = theme.colors.border)
                    }
                  />
                  {characters.length > 2 && (
                    <button
                      onClick={() => handleRemoveCharacter(index)}
                      style={{
                        padding: '12px 16px',
                        background: theme.colors.error,
                        border: 'none',
                        borderRadius: 8,
                        color: theme.colors.text,
                        cursor: 'pointer',
                        fontSize: 16,
                      }}
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button
              onClick={handleAddCharacter}
              style={{
                marginTop: 12,
                padding: '10px 16px',
                background: 'none',
                border: `2px dashed ${theme.colors.border}`,
                borderRadius: 8,
                color: theme.colors.primary,
                cursor: 'pointer',
                fontSize: 14,
                width: '100%',
              }}
            >
              + Add Character
            </button>
          </div>

          {/* Word Packs */}
          <WordPackSelector
            selectedPacks={selectedWordPacks}
            onChange={setSelectedWordPacks}
          />

          {/* Create Button */}
          <button
            onClick={handleCreate}
            disabled={creating}
            style={{
              marginTop: 16,
              padding: '16px',
              background: creating
                ? theme.colors.textTertiary
                : theme.colors.primary,
              color: theme.colors.text,
              border: 'none',
              borderRadius: 8,
              fontSize: 18,
              fontWeight: 600,
              cursor: creating ? 'not-allowed' : 'pointer',
            }}
          >
            {creating ? 'Creating...' : 'Create Project'}
          </button>
        </div>
      </div>
    </div>
  );
}
