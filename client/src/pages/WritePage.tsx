import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store';
import { Editor } from '../components/Editor';
import { Inbox } from '../components/Inbox';
import { SceneSettingsModal } from '../components/SceneSettingsModal';
import { type Scene } from '../db';
import { useAuth } from '../contexts/AuthContext';
import { UserMenu } from '../components/UserMenu';
import { useTheme } from '../contexts/ThemeContext';
import { useTutorial } from '../contexts/TutorialContext';
import { Step } from 'react-joyride';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

interface ServerScene {
  _id: string;
  userId: string;
  projectId: string;
  title: string;
  text: string;
  tags: { characters: string[]; locations: string[]; tones: string[] };
  isPublic: boolean;
  slug: string;
  createdAt: string;
  updatedAt: string;
}

export function WritePage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const { theme } = useTheme();
  const { startTutorial } = useTutorial();
  const { projects } = useAppStore();
  const [loading, setLoading] = useState(true);
  const [project, setProject] = useState<any>(null);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [cards, setCards] = useState<any[]>([]);
  const [activeSceneId, setActiveSceneId] = useState<string | null>(null);
  const [showInbox, setShowInbox] = useState(false);
  const [editingScene, setEditingScene] = useState<Scene | null>(null);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>(
    'saved'
  );
  const saveTimeoutRef = useRef<NodeJS.Timeout>();
  const [showSceneList, setShowSceneList] = useState(() => {
    // Auto-hide on mobile initially
    return window.innerWidth > 768;
  });

  const tutorialSteps: Step[] = [
    {
      target: 'body',
      content: (
        <div>
          <h2 style={{ marginTop: 0 }}>Welcome to the Writing Space! ✍️</h2>
          <p>
            This is where you'll organize and develop your story ideas. Let me
            show you around!
          </p>
        </div>
      ),
      placement: 'center',
    },
    {
      target: '.scene-list',
      content: (
        <div>
          <h3 style={{ marginTop: 0 }}>Scenes</h3>
          <p>
            Your story is organized into scenes. Each scene is a separate
            section where you can write and develop different parts of your
            story.
          </p>
          <p>
            Click "New Scene" to create additional scenes as your story grows!
          </p>
        </div>
      ),
      disableBeacon: true,
    },
    {
      target: 'button[data-tour="inbox-button"]',
      content: (
        <div>
          <h3 style={{ marginTop: 0 }}>The Inbox</h3>
          <p>
            All the text you create while playing the Falling Words game appears
            here!
          </p>
          <p>
            You can drag ideas from your Inbox into scenes, helping you
            transform playful word combinations into structured story content.
          </p>
        </div>
      ),
    },
    {
      target: '.editor-container',
      content: (
        <div>
          <h3 style={{ marginTop: 0 }}>The Editor</h3>
          <p>
            This is where you write your scene content. Everything auto-saves as
            you type!
          </p>
          <p>
            You can also drag text from your Inbox directly into the editor to
            incorporate your game-generated ideas.
          </p>
        </div>
      ),
    },
    {
      target: 'body',
      content: (
        <div>
          <h2 style={{ marginTop: 0 }}>You're All Set! 🎉</h2>
          <p>
            Now you know the basics of DraftDrop! Play the game when you need
            inspiration, organize ideas in your Inbox, and develop them into
            scenes.
          </p>
          <p>Happy writing!</p>
        </div>
      ),
      placement: 'center',
    },
  ];

  const loadProject = async () => {
    if (!projectId || !token) return;

    try {
      const response = await fetch(`${API_URL}/projects/${projectId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setProject(data);
      }
    } catch (error) {
      console.error('Failed to load project:', error);
    }
  };

  const loadScenes = async () => {
    if (!projectId || !token) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/scenes/project/${projectId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data: ServerScene[] = await response.json();
        setScenes(
          data.map((s) => ({
            id: s._id,
            projectId: s.projectId,
            title: s.title,
            text: s.text,
            tags: s.tags,
            isPublic: s.isPublic,
            slug: s.slug,
            createdAt: new Date(s.createdAt).getTime(),
            updatedAt: new Date(s.updatedAt).getTime(),
          }))
        );
      }
    } catch (error) {
      console.error('Failed to load scenes:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCards = async () => {
    if (!projectId || !token) return;

    try {
      const response = await fetch(`${API_URL}/cards/project/${projectId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setCards(data.map((c: any) => ({ ...c, id: c._id })));
      }
    } catch (error) {
      console.error('Failed to load cards:', error);
    }
  };

  useEffect(() => {
    if (projectId && token) {
      loadProject();
      loadScenes();
      loadCards();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId, token]);

  useEffect(() => {
    // Start tutorial for first-time users when they reach this page
    if (!loading && user && !user.hasCompletedTutorial && scenes.length > 0) {
      setTimeout(() => {
        startTutorial(tutorialSteps, 'write', true); // Mark as final tutorial
      }, 500);
    }
  }, [loading, user, scenes]);

  useEffect(() => {
    if (scenes.length > 0 && !activeSceneId) {
      setActiveSceneId(scenes[0].id);
    } else if (scenes.length === 0) {
      setActiveSceneId(null);
    } else if (activeSceneId && !scenes.find((s) => s.id === activeSceneId)) {
      // Active scene was deleted
      setActiveSceneId(scenes[0]?.id || null);
    }
  }, [scenes, activeSceneId]);

  const handleCreateScene = async () => {
    if (!projectId || !token) return;

    try {
      const response = await fetch(`${API_URL}/scenes/project/${projectId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: `Scene ${scenes.length + 1}`,
        }),
      });

      if (response.ok) {
        await loadScenes();
      }
    } catch (error) {
      console.error('Failed to create scene:', error);
    }
  };

  const handleDeleteScene = async (sceneId: string) => {
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/scenes/${sceneId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        await loadScenes();
      }
    } catch (error) {
      console.error('Failed to delete scene:', error);
    }
  };

  const updateSceneText = async (sceneId: string, text: string) => {
    if (!token) return;

    // Immediately update local state for responsive UI
    setScenes((prev) =>
      prev.map((s) => (s.id === sceneId ? { ...s, text } : s))
    );

    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Set status to unsaved
    setSaveStatus('unsaved');

    // Debounce the API call - save after 2 seconds of no typing
    saveTimeoutRef.current = setTimeout(async () => {
      setSaveStatus('saving');
      try {
        await fetch(`${API_URL}/scenes/${sceneId}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ text }),
        });
        setSaveStatus('saved');
        // Auto-hide "saved" status after 2 seconds
        setTimeout(() => {
          setSaveStatus('saved');
        }, 2000);
      } catch (error) {
        console.error('Failed to update scene:', error);
        setSaveStatus('unsaved');
      }
    }, 2000); // Wait 2 seconds after last keystroke
  };

  // Manual save function
  const saveNow = useCallback(async () => {
    if (!activeSceneId || !token || saveStatus === 'saved') return;

    // Clear any pending debounced save
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    const scene = scenes.find((s) => s.id === activeSceneId);
    if (!scene) return;

    setSaveStatus('saving');
    try {
      await fetch(`${API_URL}/scenes/${activeSceneId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: scene.text }),
      });
      setSaveStatus('saved');
      setTimeout(() => {
        setSaveStatus('saved');
      }, 2000);
    } catch (error) {
      console.error('Failed to save scene:', error);
      setSaveStatus('unsaved');
    }
  }, [activeSceneId, token, scenes, saveStatus]);

  // Clean up timeout on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  // Keyboard shortcut for saving (Ctrl+S / Cmd+S)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        saveNow();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [saveNow]);

  const updateSceneMetadata = async (
    sceneId: string,
    updates: Partial<Pick<Scene, 'title' | 'tags'>>
  ) => {
    if (!token) return;

    try {
      await fetch(`${API_URL}/scenes/${sceneId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });
      await loadScenes();
    } catch (error) {
      console.error('Failed to update scene metadata:', error);
    }
  };

  const activeScene = scenes.find((s) => s.id === activeSceneId);
  const unusedCards = cards.filter(
    (c) => c.status === 'inbox' || c.status === 'pinned'
  );

  // Generate projectSlug from title if not set (for projects created before slug feature)
  const projectSlug =
    project?.slug ||
    (project?.title || 'untitled')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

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
            {project?.title || 'Write'}
          </h1>
        </div>
        <div
          style={{ display: 'flex', gap: 12, alignItems: 'center' }}
          className="header-actions"
        >
          {/* Save status indicator - hidden on mobile, shown in editor toolbar */}
          <div
            className="save-status-header"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 16px',
              fontSize: 14,
              color: theme.colors.textSecondary,
            }}
          >
            {saveStatus === 'saving' && (
              <>
                <span style={{ opacity: 0.7 }}>●</span>
                <span>Saving...</span>
              </>
            )}
            {saveStatus === 'unsaved' && (
              <>
                <span style={{ color: theme.colors.error }}>●</span>
                <span>Unsaved</span>
                <button
                  onClick={saveNow}
                  style={{
                    padding: '4px 12px',
                    background: theme.colors.primary,
                    color: theme.colors.text,
                    border: 'none',
                    borderRadius: 6,
                    cursor: 'pointer',
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                  title="Save now (Ctrl+S)"
                >
                  Save
                </button>
              </>
            )}
            {saveStatus === 'saved' && (
              <>
                <span style={{ color: theme.colors.success }}>●</span>
                <span>Saved</span>
              </>
            )}
          </div>
          <button
            data-tour="inbox-button"
            onClick={() => setShowInbox(!showInbox)}
            style={{
              padding: '8px 20px',
              background: showInbox
                ? theme.colors.primary
                : theme.colors.backgroundSecondary,
              color: showInbox ? '#ffffff' : theme.colors.text,
              border: 'none',
              borderRadius: 8,
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: 14,
              position: 'relative',
            }}
          >
            📥 Inbox
            {unusedCards.length > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: -6,
                  right: -6,
                  background: theme.colors.error,
                  color: theme.colors.text,
                  borderRadius: 12,
                  padding: '2px 6px',
                  fontSize: 11,
                  fontWeight: 700,
                }}
              >
                {unusedCards.length}
              </span>
            )}
          </button>
          <button
            onClick={() => navigate(`/project/${projectId}/play`)}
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
            🎮 Play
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

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Scene List */}
        {showSceneList && (
          <div
            className="scene-list"
            style={{
              width: 240,
              background: theme.colors.backgroundTertiary,
              borderRight: `1px solid ${theme.colors.border}`,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div
              style={{
                padding: '16px 12px',
                borderBottom: `1px solid ${theme.colors.border}`,
              }}
            >
              <button
                onClick={handleCreateScene}
                style={{
                  width: '100%',
                  padding: '10px',
                  background: theme.colors.primary,
                  color: theme.colors.primaryText,
                  border: 'none',
                  borderRadius: 8,
                  cursor: 'pointer',
                  fontSize: 14,
                  fontWeight: 600,
                }}
              >
                + New Scene
              </button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
              {scenes.map((scene, index) => (
                <div
                  key={scene.id}
                  style={{
                    marginBottom: 4,
                    position: 'relative',
                  }}
                >
                  <button
                    onClick={() => setActiveSceneId(scene.id)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      paddingRight: '36px',
                      background:
                        activeSceneId === scene.id
                          ? theme.colors.backgroundSecondary
                          : 'transparent',
                      border:
                        activeSceneId === scene.id
                          ? `2px solid ${theme.colors.primary}`
                          : '2px solid transparent',
                      borderRadius: 8,
                      color: theme.colors.text,
                      textAlign: 'left',
                      cursor: 'pointer',
                      fontSize: 14,
                    }}
                  >
                    <div style={{ fontWeight: 600 }}>
                      {scene.title || `Scene ${index + 1}`}
                    </div>
                    <div style={{ fontSize: 12, opacity: 0.8, marginTop: 4 }}>
                      {scene.text.split(/\s+/).filter(Boolean).length} words
                    </div>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingScene(scene);
                    }}
                    style={{
                      position: 'absolute',
                      top: '8px',
                      right: '8px',
                      background: 'none',
                      border: 'none',
                      color: theme.colors.textSecondary,
                      fontSize: 16,
                      cursor: 'pointer',
                      padding: '4px',
                    }}
                    title="Scene settings"
                  >
                    ⚙️
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Editor */}
        <div
          className="editor-container"
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
          }}
        >
          {/* Toggle Scene List Button */}
          <div
            style={{
              padding: '8px 12px',
              borderBottom: `1px solid ${theme.colors.border}`,
              background: theme.colors.backgroundTertiary,
            }}
          >
            <button
              onClick={() => setShowSceneList(!showSceneList)}
              style={{
                padding: '6px 12px',
                background: theme.colors.background,
                color: theme.colors.text,
                border: `1px solid ${theme.colors.border}`,
                borderRadius: 6,
                cursor: 'pointer',
                fontSize: 18,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 40,
                height: 32,
              }}
              title={showSceneList ? 'Hide scenes' : 'Show scenes'}
            >
              {showSceneList ? '◧' : '☰'}
            </button>
          </div>

          <div style={{ flex: 1, minHeight: 0 }}>
            {activeScene ? (
              <Editor
                key={activeScene.id}
                content={activeScene.text}
                onChange={(text) => updateSceneText(activeScene.id, text)}
                saveStatus={saveStatus}
                onSave={saveNow}
              />
            ) : (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  color: theme.colors.textSecondary,
                }}
              >
                Create a scene to start writing
              </div>
            )}
          </div>
        </div>

        {/* Inbox */}
        {showInbox && activeScene && (
          <Inbox
            sceneId={activeScene.id}
            onClose={() => setShowInbox(false)}
            onSceneUpdate={loadScenes}
            onCardsUpdate={loadCards}
          />
        )}
      </div>

      {/* Scene Settings Modal */}
      {editingScene && (
        <SceneSettingsModal
          scene={editingScene}
          onSave={(
            updates: Partial<Pick<Scene, 'title' | 'tags' | 'isPublic'>>
          ) => updateSceneMetadata(editingScene.id, updates)}
          onDelete={() => handleDeleteScene(editingScene.id)}
          onClose={() => setEditingScene(null)}
          username={user?.username}
          projectSlug={projectSlug}
          projectTitle={project?.title}
        />
      )}
    </div>
  );
}
