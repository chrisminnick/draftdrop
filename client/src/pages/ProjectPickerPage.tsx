import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { type Project } from '../db';
import { ProjectSettingsModal } from '../components/ProjectSettingsModal';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { UserMenu } from '../components/UserMenu';
import { SiteNav } from '../components/SiteNav';
import { Footer } from '../components/Footer';
import { useTutorial } from '../contexts/TutorialContext';
import { Step } from 'react-joyride';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export function ProjectPickerPage() {
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const { theme } = useTheme();
  const { startTutorial } = useTutorial();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const tutorialSteps: Step[] = [
    {
      target: 'body',
      content: (
        <div>
          <h2 style={{ marginTop: 0 }}>Welcome to DraftDrop! 🎉</h2>
          <p>
            DraftDrop is a creative writing tool that helps you overcome
            writer's block by making writing fun and playful. Let's take a quick
            tour!
          </p>
        </div>
      ),
      placement: 'center',
    },
    {
      target: 'button[data-tour="new-project"]',
      content: (
        <div>
          <h3 style={{ marginTop: 0 }}>Create Your First Project</h3>
          <p>
            Click here to create a new writing project. You'll set a title,
            genre, and add characters to your story.
          </p>
        </div>
      ),
    },
  ];

  useEffect(() => {
    loadProjects();
  }, [token]);

  useEffect(() => {
    // Start tutorial for first-time users
    if (
      !loading &&
      user &&
      !user.hasCompletedTutorial &&
      projects.length === 0
    ) {
      // Small delay to ensure DOM is ready
      setTimeout(() => {
        startTutorial(tutorialSteps, 'project-picker');
      }, 500);
    }
  }, [loading, user, projects]);

  const loadProjects = async () => {
    if (!token) return;

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/projects`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        // Map server _id to client id
        setProjects(data.map((p: any) => ({ ...p, id: p._id })));
      } else {
        setError('Failed to load projects');
      }
    } catch (err) {
      setError('Failed to connect to server');
      console.error('Failed to load projects:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectProject = (projectId: string) => {
    navigate(`/project/${projectId}/play`);
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!token) return;

    if (!confirm('Are you sure you want to delete this project?')) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/projects/${projectId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        await loadProjects();
      } else {
        alert('Failed to delete project');
      }
    } catch (err) {
      alert('Failed to delete project');
    }
  };

  const updateProjectMetadata = async (
    projectId: string,
    updates: Partial<Pick<Project, 'title' | 'genre'>>
  ) => {
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/projects/${projectId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        alert('Failed to update project');
      }
    } catch (err) {
      alert('Failed to update project');
    }
  };

  if (loading) {
    return (
      <div
        style={{
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          background: theme.colors.background,
        }}
      >
        <SiteNav currentPage="projects" userMenu={<UserMenu />} />
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: theme.colors.text,
          }}
        >
          Loading...
        </div>
        <Footer />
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
      <SiteNav currentPage="projects" userMenu={<UserMenu />} />

      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '40px 20px',
        }}
      >
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          {/* Error Message */}
          {error && (
            <div
              style={{
                padding: '16px',
                marginBottom: '24px',
                background: theme.colors.errorBackground,
                color: theme.colors.error,
                borderRadius: '8px',
                textAlign: 'center',
              }}
            >
              {error}
            </div>
          )}

          {/* New Project Button */}
          <button
            data-tour="new-project"
            onClick={() => navigate('/new-project')}
            style={{
              width: '100%',
              padding: '24px',
              background: theme.colors.primary,
              color: '#ffffff',
              border: 'none',
              borderRadius: 12,
              fontSize: 18,
              fontWeight: 600,
              cursor: 'pointer',
              marginBottom: 32,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = theme.colors.primaryHover)
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = theme.colors.primary)
            }
          >
            <span style={{ fontSize: 24 }}>+</span>
            New Project
          </button>

          {/* Projects List */}
          {projects.length > 0 ? (
            <div>
              <h2
                style={{
                  color: theme.colors.textSecondary,
                  textTransform: 'uppercase',
                  letterSpacing: 1,
                  opacity: 0.6,
                  marginBottom: 16,
                }}
              >
                Your Projects
              </h2>
              <div
                style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
              >
                {projects.map((project) => (
                  <div
                    key={project.id}
                    style={{
                      position: 'relative',
                      padding: '20px 24px',
                      background: theme.colors.backgroundSecondary,
                      border: `2px solid ${theme.colors.border}`,
                      borderRadius: 12,
                      color: theme.colors.text,
                      transition: 'all 0.2s',
                    }}
                  >
                    <button
                      onClick={() => handleSelectProject(project.id)}
                      style={{
                        width: '100%',
                        background: 'none',
                        border: 'none',
                        color: theme.colors.text,
                        textAlign: 'left',
                        cursor: 'pointer',
                        padding: 0,
                        paddingRight: '40px',
                      }}
                    >
                      <div
                        style={{
                          fontSize: 20,
                          fontWeight: 600,
                          marginBottom: 8,
                        }}
                      >
                        {project.title || 'Untitled Project'}
                      </div>
                      <div
                        style={{
                          fontSize: 14,
                          color: theme.colors.textSecondary,
                          display: 'flex',
                          gap: 16,
                        }}
                      >
                        {project.genre && <span>Genre: {project.genre}</span>}
                        <span>{project.cast.length} characters</span>
                        <span>{project.sceneOrder.length} scenes</span>
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: theme.colors.textTertiary,
                          marginTop: 8,
                        }}
                      >
                        Last updated:{' '}
                        {new Date(project.updatedAt).toLocaleDateString()}
                      </div>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingProject(project);
                      }}
                      style={{
                        position: 'absolute',
                        top: '16px',
                        right: '16px',
                        background: 'none',
                        border: 'none',
                        color: theme.colors.textSecondary,
                        fontSize: 20,
                        cursor: 'pointer',
                        padding: '4px',
                      }}
                      title="Project settings"
                    >
                      ⚙️
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div
              style={{
                textAlign: 'center',
                padding: '60px 20px',
                color: theme.colors.textSecondary,
              }}
            >
              <p style={{ fontSize: 18, marginBottom: 8 }}>No projects yet</p>
              <p style={{ fontSize: 14 }}>
                Create your first project to start playing!
              </p>
            </div>
          )}
        </div>
      </div>

      <Footer />

      {/* Project Settings Modal */}
      {editingProject && (
        <ProjectSettingsModal
          project={editingProject}
          onSave={async (
            updates: Partial<
              Pick<Project, 'title' | 'genre' | 'selectedWordPacks'>
            >
          ) => {
            await updateProjectMetadata(editingProject.id, updates);
            await loadProjects();
            setEditingProject(null);
          }}
          onDelete={() => {
            handleDeleteProject(editingProject.id);
            setEditingProject(null);
          }}
          onClose={() => setEditingProject(null)}
        />
      )}
    </div>
  );
}
