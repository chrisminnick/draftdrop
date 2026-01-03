import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../db';
import { id } from '../utils/id';
import { WordPackSelector } from '../components/WordPackSelector';

export function NewProjectPage() {
  const navigate = useNavigate();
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
    if (creating) return;

    const validCharacters = characters.filter((c) => c.trim());
    if (validCharacters.length < 2) {
      alert('Please add at least 2 characters');
      return;
    }

    setCreating(true);

    try {
      const projectId = id('project-');
      const sceneId = id('scene-');
      const now = Date.now();

      // Create project
      await db.projects.put({
        id: projectId,
        title: title.trim() || 'Untitled Project',
        genre: genre.trim(),
        cast: validCharacters.map((name) => ({
          id: id('char-'),
          name: name.trim(),
        })),
        themesRecent: [],
        sceneOrder: [sceneId],
        selectedWordPacks:
          selectedWordPacks.length > 0 ? selectedWordPacks : undefined,
        createdAt: now,
        updatedAt: now,
      });

      // Create first scene
      await db.scenes.put({
        id: sceneId,
        projectId,
        title: 'Scene 1',
        text: '',
        tags: { characters: [], locations: [], tones: [] },
        createdAt: now,
        updatedAt: now,
      });

      // Navigate to play page
      navigate(`/project/${projectId}/play`);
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
        background: '#0a0a0a',
        color: '#fff',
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
              color: '#3b82f6',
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
                background: '#1a1a1a',
                border: '2px solid #333',
                borderRadius: 8,
                color: '#fff',
                fontSize: 16,
                outline: 'none',
              }}
              onFocus={(e) => (e.currentTarget.style.borderColor = '#3b82f6')}
              onBlur={(e) => (e.currentTarget.style.borderColor = '#333')}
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
                background: '#1a1a1a',
                border: '2px solid #333',
                borderRadius: 8,
                color: '#fff',
                fontSize: 16,
                outline: 'none',
              }}
              onFocus={(e) => (e.currentTarget.style.borderColor = '#3b82f6')}
              onBlur={(e) => (e.currentTarget.style.borderColor = '#333')}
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
                      background: '#1a1a1a',
                      border: '2px solid #333',
                      borderRadius: 8,
                      color: '#fff',
                      fontSize: 16,
                      outline: 'none',
                    }}
                    onFocus={(e) =>
                      (e.currentTarget.style.borderColor = '#3b82f6')
                    }
                    onBlur={(e) => (e.currentTarget.style.borderColor = '#333')}
                  />
                  {characters.length > 2 && (
                    <button
                      onClick={() => handleRemoveCharacter(index)}
                      style={{
                        padding: '12px 16px',
                        background: '#ef4444',
                        border: 'none',
                        borderRadius: 8,
                        color: '#fff',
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
                border: '2px dashed #333',
                borderRadius: 8,
                color: '#3b82f6',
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
                ? '#666'
                : 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
              color: '#fff',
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
