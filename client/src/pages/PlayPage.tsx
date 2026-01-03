import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store';
import { FallingWords } from '../games/FallingWords';
import { id } from '../utils/id';

export function PlayPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { loadProjectData, createCard } = useAppStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (projectId) {
      loadProjectData(projectId).then(() => setLoading(false));
    }
  }, [projectId, loadProjectData]);

  const handleAddText = async (text: string) => {
    if (!projectId) return;

    const sessionId = id('session-');
    await createCard({
      id: id('card-'),
      projectId,
      type: 'stream',
      content: text,
      source: { gameType: 'falling-words', sessionId },
      status: 'inbox',
      createdAt: Date.now(),
    });
  };

  const handleGameEnd = () => {
    if (projectId) {
      navigate(`/project/${projectId}/write`);
    }
  };

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          background: '#0a0a0a',
          color: '#fff',
        }}
      >
        Loading...
      </div>
    );
  }

  return (
    <div
      style={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: '#0a0a0a',
      }}
    >
      {/* Header */}
      <header
        style={{
          padding: '16px 24px',
          borderBottom: '1px solid #333',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: '#0a0a0a',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button
            onClick={() => navigate('/')}
            style={{
              background: 'none',
              border: 'none',
              color: '#3b82f6',
              fontSize: 14,
              cursor: 'pointer',
              padding: 0,
            }}
          >
            ← Projects
          </button>
          <h1
            style={{ margin: 0, fontSize: 24, fontWeight: 700, color: '#fff' }}
          >
            Play
          </h1>
        </div>
        <button
          onClick={() => navigate(`/project/${projectId}/write`)}
          style={{
            padding: '8px 20px',
            background: '#333',
            color: '#fff',
            border: 'none',
            borderRadius: 8,
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: 14,
          }}
        >
          ✍️ Write
        </button>
      </header>

      {/* Game */}
      <main style={{ flex: 1, overflow: 'hidden' }}>
        <FallingWords onAddText={handleAddText} onGameEnd={handleGameEnd} />
      </main>
    </div>
  );
}
