import React, { useState } from 'react';
import { Editor } from './components/Editor';
import { FallingWords } from './games/FallingWords';

export default function App() {
  const [view, setView] = useState<'write' | 'play'>('play');
  const [content, setContent] = useState('');

  return (
    <div
      style={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: '#1a1a1a',
        color: '#fff',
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
        }}
      >
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>NovelToy</h1>
        <div style={{ display: 'flex', gap: 12 }}>
          <button
            onClick={() => setView('play')}
            style={{
              padding: '8px 20px',
              background: view === 'play' ? '#3b82f6' : '#333',
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            🎮 Play
          </button>
          <button
            onClick={() => setView('write')}
            style={{
              padding: '8px 20px',
              background: view === 'write' ? '#3b82f6' : '#333',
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
        </div>
      </header>

      {/* Main Content */}
      <main style={{ flex: 1, overflow: 'hidden' }}>
        {view === 'play' ? (
          <FallingWords
            onAddText={(text) => {
              setContent(content + '\n\n' + text);
            }}
            onGameEnd={() => setView('write')}
          />
        ) : (
          <Editor content={content} onChange={setContent} />
        )}
      </main>
    </div>
  );
}
