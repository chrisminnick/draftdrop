import React, { useState } from 'react';
import { useAppStore } from '../store';

type InboxProps = {
  sceneId: string;
  onClose: () => void;
};

export function Inbox({ sceneId, onClose }: InboxProps) {
  const { cards, toggleCardPin, appendCardToScene, deleteCard } = useAppStore();
  const [filter, setFilter] = useState<'all' | 'pinned' | 'unused' | 'used'>(
    'unused'
  );

  const filteredCards = cards.filter((card) => {
    if (filter === 'pinned') return card.status === 'pinned';
    if (filter === 'unused')
      return card.status === 'inbox' || card.status === 'pinned';
    if (filter === 'used') return card.status === 'used';
    return true;
  });

  const handleInsertCard = async (cardId: string) => {
    await appendCardToScene(sceneId, cardId);
  };

  const handleDeleteCard = async (cardId: string) => {
    if (confirm('Delete this card? This action cannot be undone.')) {
      await deleteCard(cardId);
    }
  };

  return (
    <div
      style={{
        width: 400,
        background: '#0a0a0a',
        borderLeft: '1px solid #333',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '16px',
          borderBottom: '1px solid #333',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#fff' }}>
          Inbox
        </h2>
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            color: '#fff',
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
          borderBottom: '1px solid #333',
          display: 'flex',
          gap: 8,
        }}
      >
        {(['all', 'pinned', 'unused', 'used'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '6px 12px',
              background: filter === f ? '#3b82f6' : '#1a1a1a',
              border: 'none',
              borderRadius: 6,
              color: '#fff',
              cursor: 'pointer',
              fontSize: 12,
              textTransform: 'capitalize',
            }}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Cards List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
        {filteredCards.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '40px 20px',
              color: '#666',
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
                  background: '#1a1a1a',
                  border: '2px solid #333',
                  borderRadius: 8,
                  color: '#fff',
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
                      onClick={() => toggleCardPin(card.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: card.status === 'pinned' ? '#fbbf24' : '#666',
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
                        color: '#ef4444',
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
                      background: '#3b82f6',
                      border: 'none',
                      borderRadius: 6,
                      color: '#fff',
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
