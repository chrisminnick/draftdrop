import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store';
import { FallingWords } from '../games/FallingWords';
import { id } from '../utils/id';
import { db } from '../db';
import {
  PRE_INSTALLED_WORD_PACKS,
  type CustomWordPack,
} from '../customWordPacks';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { UserMenu } from '../components/UserMenu';
import { useTutorial } from '../contexts/TutorialContext';
import { Step } from 'react-joyride';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export function PlayPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const { theme } = useTheme();
  const { startTutorial } = useTutorial();
  const { loadProjectData, projects, scenes } = useAppStore();
  const [loading, setLoading] = useState(true);
  const [wordPacks, setWordPacks] = useState<CustomWordPack[]>([]);

  const project = projects.find((p) => p.id === projectId);
  const characterNames = project?.cast.map((c) => c.name) || [];

  // Get all unique location names from scenes in this project
  const locationNames = Array.from(
    new Set(
      scenes
        .filter((s) => s.projectId === projectId)
        .flatMap((s) => s.tags.locations)
    )
  );

  // Combine character names and locations for special words
  const specialWords = [...characterNames, ...locationNames];

  const tutorialSteps: Step[] = [
    {
      target: 'body',
      content: (
        <div>
          <h2 style={{ marginTop: 0 }}>The Falling Words Game 🎮</h2>
          <p>
            This is where the magic happens! The Falling Words game helps you
            overcome writer's block by turning writing into a fun, pressure-free
            activity.
          </p>
        </div>
      ),
      placement: 'center',
    },
    {
      target: 'main',
      content: (
        <div>
          <h3 style={{ marginTop: 0 }}>How to Play</h3>
          <p>
            Words will fall from the top of the screen. Type them before they
            reach the bottom! As you type, you'll create sentences that might
            spark story ideas.
          </p>
          <p>
            Don't worry about making perfect sense - just let the words flow!
            Any text you create will be saved to your Inbox.
          </p>
        </div>
      ),
    },
    {
      target: 'button[data-tour="write-button"]',
      content: (
        <div>
          <h3 style={{ marginTop: 0 }}>Ready to Write?</h3>
          <p>
            When you're done playing, click "Write" to organize your ideas into
            scenes. Let's check that out next!
          </p>
        </div>
      ),
    },
  ];

  useEffect(() => {
    if (projectId) {
      loadProjectData(projectId).then(async () => {
        // Load selected word packs
        const proj = await db.projects.get(projectId);
        if (proj?.selectedWordPacks && proj.selectedWordPacks.length > 0) {
          const packs = await Promise.all(
            proj.selectedWordPacks.map(async (packId) => {
              // Check pre-installed first
              const preInstalled = PRE_INSTALLED_WORD_PACKS.find(
                (p) => p.id === packId
              );
              if (preInstalled) return preInstalled;
              // Check custom uploaded packs
              return await db.customWordPacks.get(packId);
            })
          );
          setWordPacks(packs.filter(Boolean) as CustomWordPack[]);
        }
        setLoading(false);
      });
    }
  }, [projectId, loadProjectData]);

  useEffect(() => {
    // Start tutorial for first-time users when they reach this page
    if (!loading && user && !user.hasCompletedTutorial && project) {
      setTimeout(() => {
        startTutorial(tutorialSteps, 'play');
      }, 500);
    }
  }, [loading, user, project]);

  const handleAddText = async (text: string) => {
    if (!projectId || !token) return;

    const sessionId = id('session-');
    try {
      await fetch(`${API_URL}/cards/project/${projectId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          type: 'stream',
          content: text,
          source: { gameType: 'falling-words', sessionId },
          status: 'inbox',
        }),
      });
    } catch (error) {
      console.error('Failed to create card:', error);
    }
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
          background: theme.colors.background,
          color: theme.colors.text,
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
        background: theme.colors.background,
      }}
    >
      {/* Header */}
      <header
        style={{
          padding: '16px 24px',
          borderBottom: `1px solid ${theme.colors.border}`,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: theme.colors.background,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <h1
            style={{
              margin: 0,
              fontSize: 24,
              fontWeight: 700,
              color: theme.colors.text,
            }}
            className="project-title"
          >
            {project?.title || 'Play'}
          </h1>
        </div>
        <div
          style={{ display: 'flex', alignItems: 'center', gap: 16 }}
          className="header-actions"
        >
          <button
            data-tour="write-button"
            onClick={() => navigate(`/project/${projectId}/write`)}
            style={{
              padding: '8px 20px',
              background: theme.colors.backgroundSecondary,
              color: theme.colors.text,
              border: 'none',
              borderRadius: 8,
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            ✍️ Write
          </button>
          <button
            onClick={() => navigate('/')}
            style={{
              padding: '8px 20px',
              background: theme.colors.backgroundSecondary,
              color: theme.colors.text,
              border: 'none',
              borderRadius: 8,
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            📁 Projects
          </button>
          <UserMenu />
        </div>
      </header>

      {/* Game */}
      <main style={{ flex: 1, overflow: 'hidden' }}>
        <FallingWords
          onAddText={handleAddText}
          onGameEnd={handleGameEnd}
          customWords={characterNames}
          specialWords={specialWords}
          customWordPacks={wordPacks}
        />
      </main>
    </div>
  );
}
