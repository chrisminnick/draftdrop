import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store';
import { useAuth } from '../contexts/AuthContext';
import { useParams } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

type InboxProps = {
  sceneId: string;
  onClose: () => void;
  onSceneUpdate?: () => void;
  onCardsUpdate?: () => void;
};

interface ServerCard {
  _id: string;
  userId: string;
  projectId: string;
  type: string;
  content: string;
  contentMeta?: any;
  source: { gameType: string; sessionId: string };
  tags: any;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export function Inbox({
  sceneId,
  onClose,
  onSceneUpdate,
  onCardsUpdate,
}: InboxProps) {
  const { projectId } = useParams<{ projectId: string }>();
  const { token } = useAuth();
  const { appendCardToScene } = useAppStore();
  const { theme } = useTheme();
  const [filter, setFilter] = useState<'all' | 'pinned' | 'unused' | 'used'>(
    'unused'
  );
  const [scope, setScope] = useState<'project' | 'global'>('project');
  const [cards, setCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCards = async () => {
    if (!token) return;
    setLoading(true);

    try {
      const url =
        scope === 'global'
          ? `${API_URL}/cards`
          : `${API_URL}/cards/project/${projectId}`;

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data: ServerCard[] = await response.json();
        setCards(
          data.map((c) => ({
            id: c._id,
            projectId: c.projectId,
            type: c.type,
            content: c.content,
            contentMeta: c.contentMeta,
            source: c.source,
            tags: c.tags,
            status: c.status,
            createdAt: new Date(c.createdAt).getTime(),
            updatedAt: new Date(c.updatedAt).getTime(),
          }))
        );
      }
    } catch (error) {
      console.error('Failed to load cards:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCards();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope, projectId, token]);

  const filteredCards = cards.filter((card) => {
    if (filter === 'pinned') return card.status === 'pinned';
    if (filter === 'unused')
      return card.status === 'inbox' || card.status === 'pinned';
    if (filter === 'used') return card.status === 'used';
    return true;
  });

  const handleInsertCard = async (cardId: string) => {
    const card = cards.find((c) => c.id === cardId);
    if (!card || !token) return;

    try {
      // Get the current scene
      const sceneResponse = await fetch(`${API_URL}/scenes/${sceneId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!sceneResponse.ok) {
        console.error('Failed to fetch scene');
        return;
      }

      const scene = await sceneResponse.json();

      // Determine content to append
      const content =
        card.type === 'stream' && card.contentMeta?.stitched
          ? card.contentMeta.stitched
          : card.content;

      // Update scene with appended content
      const newText = scene.text + (scene.text ? '\n\n' : '') + content;

      await fetch(`${API_URL}/scenes/${sceneId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: newText }),
      });

      // Mark card as used
      await fetch(`${API_URL}/cards/${cardId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: 'used' }),
      });

      // Reload cards and notify parent to reload scene
      await loadCards();
      await appendCardToScene(sceneId, cardId); // This will update local IndexedDB
      onSceneUpdate?.(); // Notify parent to refresh scene data
      onCardsUpdate?.(); // Notify parent to refresh cards data
    } catch (error) {
      console.error('Failed to insert card:', error);
    }
  };

  const handleTogglePin = async (cardId: string) => {
    if (!token) return;
    const card = cards.find((c) => c.id === cardId);
    if (!card) return;

    try {
      const newStatus = card.status === 'pinned' ? 'inbox' : 'pinned';
      await fetch(`${API_URL}/cards/${cardId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      await loadCards();
    } catch (error) {
      console.error('Failed to toggle pin:', error);
    }
  };

  const handleDeleteCard = async (cardId: string) => {
    if (!token) return;
    if (!confirm('Delete this card? This action cannot be undone.')) return;

    try {
      await fetch(`${API_URL}/cards/${cardId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      await loadCards();
    } catch (error) {
      console.error('Failed to delete card:', error);
    }
  };

  const isMobile = window.innerWidth <= 768;

  return (
    <div
      style={{
        width: isMobile ? '100%' : 400,
        maxWidth: isMobile ? '100%' : 400,
        position: isMobile ? 'absolute' : 'relative',
        top: isMobile ? 'auto' : 'auto',
        left: isMobile ? 0 : 'auto',
        right: isMobile ? 0 : 'auto',
        bottom: isMobile ? 0 : 'auto',
        zIndex: isMobile ? 100 : 'auto',
        background: theme.colors.background,
        borderLeft: `1px solid ${theme.colors.border}`,
        display: 'flex',
        flexDirection: 'column',
        height: isMobile ? 'auto' : '100%',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '16px',
          borderBottom: `1px solid ${theme.colors.border}`,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: 18,
            fontWeight: 700,
            color: theme.colors.text,
          }}
        >
          Inbox
        </h2>
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            color: theme.colors.text,
            fontSize: 20,
            cursor: 'pointer',
            padding: 0,
          }}
        >
          ✕
        </button>
      </div>

      {/* Filters */}
      <div
        style={{
          padding: '12px',
          borderBottom: `1px solid ${theme.colors.border}`,
          display: 'flex',
          gap: 8,
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        {(['all', 'pinned', 'unused', 'used'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '6px 12px',
              background:
                filter === f
                  ? theme.colors.primary
                  : theme.colors.backgroundSecondary,
              border: 'none',
              borderRadius: 6,
              color: filter === f ? '#ffffff' : theme.colors.text,
              cursor: 'pointer',
              fontSize: 12,
              textTransform: 'capitalize',
            }}
          >
            {f}
          </button>
        ))}
        <div
          style={{
            marginLeft: 'auto',
            display: 'flex',
            gap: 8,
            alignItems: 'center',
          }}
        >
          <span style={{ fontSize: 12, color: theme.colors.textSecondary }}>
            Project
          </span>
          <label
            style={{
              position: 'relative',
              display: 'inline-block',
              width: 44,
              height: 24,
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={scope === 'global'}
              onChange={(e) =>
                setScope(e.target.checked ? 'global' : 'project')
              }
              style={{
                opacity: 0,
                width: 0,
                height: 0,
              }}
            />
            <span
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor:
                  scope === 'global'
                    ? theme.colors.primary
                    : theme.colors.textTertiary,
                borderRadius: 24,
                transition: 'background-color 0.2s',
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  content: '',
                  height: 18,
                  width: 18,
                  left: scope === 'global' ? 23 : 3,
                  bottom: 3,
                  backgroundColor: 'white',
                  borderRadius: '50%',
                  transition: 'left 0.2s',
                }}
              />
            </span>
          </label>
          <span style={{ fontSize: 12, color: theme.colors.textSecondary }}>
            Global
          </span>
        </div>
      </div>

      {/* Cards List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
        {filteredCards.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '40px 20px',
              color: theme.colors.textTertiary,
              fontSize: 14,
            }}
          >
            {filter === 'unused'
              ? 'No cards in inbox. Play a game to generate content!'
              : `No ${filter} cards`}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filteredCards.map((card) => (
              <div
                key={card.id}
                style={{
                  padding: '12px',
                  background: theme.colors.backgroundSecondary,
                  border: `2px solid ${theme.colors.border}`,
                  borderRadius: 8,
                  color: theme.colors.text,
                }}
              >
                {/* Card Header */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 8,
                  }}
                >
                  <div style={{ fontSize: 12, opacity: 0.6 }}>
                    {card.type === 'stream' ? '📝 Stream' : '📄 Card'}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      onClick={() => handleTogglePin(card.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color:
                          card.status === 'pinned'
                            ? theme.colors.accent
                            : theme.colors.textTertiary,
                        fontSize: 16,
                        cursor: 'pointer',
                        padding: 0,
                      }}
                      title={card.status === 'pinned' ? 'Unpin' : 'Pin'}
                    >
                      {card.status === 'pinned' ? '📌' : '○'}
                    </button>
                    <button
                      onClick={() => handleDeleteCard(card.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: theme.colors.error,
                        fontSize: 16,
                        cursor: 'pointer',
                        padding: 0,
                      }}
                      title="Delete card"
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                {/* Card Content */}
                <div
                  style={{
                    fontSize: 14,
                    lineHeight: 1.5,
                    marginBottom: 12,
                    maxHeight: 120,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {card.content.substring(0, 200)}
                  {card.content.length > 200 && '...'}
                </div>

                {/* Card Actions */}
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    onClick={() => handleInsertCard(card.id)}
                    style={{
                      flex: 1,
                      padding: '8px',
                      background: theme.colors.primary,
                      border: 'none',
                      borderRadius: 6,
                      color: '#ffffff',
                      cursor: 'pointer',
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    Add to Scene
                  </button>
                </div>

                {/* Timestamp */}
                <div
                  style={{
                    marginTop: 8,
                    fontSize: 11,
                    opacity: 0.4,
                  }}
                >
                  {new Date(card.createdAt).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
