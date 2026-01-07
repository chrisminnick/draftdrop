import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { SiteNav } from '../components/SiteNav';
import { Footer } from '../components/Footer';
import { UserMenu } from '../components/UserMenu';
import logo from '../images/draftdrop-logo-cropped.png';
import { type Project } from '../db';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

interface Scene {
  _id: string;
  title: string;
  isPublic: boolean;
  slug: string;
  updatedAt: string;
}

interface ProjectWithScenes extends Project {
  scenes?: Scene[];
}

export function HomePage() {
  const { user, token } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<ProjectWithScenes[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user && token) {
      loadProjectsWithScenes();
    }
  }, [user, token]);

  const loadProjectsWithScenes = async () => {
    if (!token) return;

    setLoading(true);
    try {
      // Load projects
      const projectsResponse = await fetch(`${API_URL}/projects`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (projectsResponse.ok) {
        const projectsData = await projectsResponse.json();
        
        // Load scenes for each project
        const projectsWithScenes = await Promise.all(
          projectsData.map(async (project: any) => {
            try {
              const scenesResponse = await fetch(
                `${API_URL}/scenes?projectId=${project._id}`,
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                  },
                }
              );
              
              if (scenesResponse.ok) {
                const scenesData = await scenesResponse.json();
                return { ...project, id: project._id, scenes: scenesData };
              }
              return { ...project, id: project._id, scenes: [] };
            } catch (err) {
              console.error('Failed to load scenes for project:', err);
              return { ...project, id: project._id, scenes: [] };
            }
          })
        );

        setProjects(projectsWithScenes);
      }
    } catch (err) {
      console.error('Failed to load projects:', err);
    } finally {
      setLoading(false);
    }
  };

  // Not logged in - show signup CTA
  if (!user) {
    return (
      <div
        style={{
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          background: theme.colors.background,
        }}
      >
        <SiteNav userMenu={<UserMenu />} />
        
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div
            style={{
              maxWidth: 600,
              padding: '40px 20px',
              textAlign: 'center',
              color: theme.colors.text,
            }}
          >
            <img
              src={logo}
              alt="DraftDrop"
              style={{ height: '120px', marginBottom: '32px' }}
            />
            
            <h1
              style={{
                fontSize: 42,
                fontWeight: 700,
                marginBottom: 16,
                color: theme.colors.text,
              }}
            >
              Turn Writer's Block into Writer's Play
            </h1>
            
            <p
              style={{
                fontSize: 18,
                marginBottom: 32,
                color: theme.colors.textSecondary,
                lineHeight: 1.6,
              }}
            >
              DraftDrop combines the fun of word games with the power of creative writing.
              Play to generate ideas, then organize them into stories.
            </p>
            
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                onClick={() => navigate('/signup')}
                style={{
                  padding: '16px 32px',
                  background: theme.colors.primary,
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: 12,
                  fontSize: 18,
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'background-color 0.2s',
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = theme.colors.primaryHover)
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = theme.colors.primary)
                }
              >
                Get Started Free
              </button>
              
              <button
                onClick={() => navigate('/login')}
                style={{
                  padding: '16px 32px',
                  background: 'transparent',
                  color: theme.colors.text,
                  border: `2px solid ${theme.colors.border}`,
                  borderRadius: 12,
                  fontSize: 18,
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = theme.colors.backgroundSecondary;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                Log In
              </button>
            </div>
            
            <div
              style={{
                marginTop: 64,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: 24,
              }}
            >
              <div>
                <div style={{ fontSize: 36, marginBottom: 8 }}>🎮</div>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Play</h3>
                <p style={{ fontSize: 14, color: theme.colors.textSecondary }}>
                  Catch falling words and create unique combinations
                </p>
              </div>
              
              <div>
                <div style={{ fontSize: 36, marginBottom: 8 }}>📥</div>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Collect</h3>
                <p style={{ fontSize: 14, color: theme.colors.textSecondary }}>
                  Save your favorite word combinations to your inbox
                </p>
              </div>
              
              <div>
                <div style={{ fontSize: 36, marginBottom: 8 }}>✍️</div>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Write</h3>
                <p style={{ fontSize: 14, color: theme.colors.textSecondary }}>
                  Transform ideas into scenes and stories
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <Footer />
      </div>
    );
  }

  // Logged in - show projects with scenes
  return (
    <div
      style={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: theme.colors.background,
      }}
    >
      <SiteNav userMenu={<UserMenu />} />
      
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '40px 20px',
        }}
      >
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 32,
            }}
          >
            <h1
              style={{
                fontSize: 32,
                fontWeight: 700,
                color: theme.colors.text,
                margin: 0,
              }}
            >
              Your Projects
            </h1>
            
            <button
              onClick={() => navigate('/new-project')}
              style={{
                padding: '12px 24px',
                background: theme.colors.primary,
                color: '#ffffff',
                border: 'none',
                borderRadius: 8,
                fontSize: 16,
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = theme.colors.primaryHover)
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = theme.colors.primary)
              }
            >
              <span style={{ fontSize: 20 }}>+</span>
              New Project
            </button>
          </div>

          {loading ? (
            <div
              style={{
                textAlign: 'center',
                padding: 60,
                color: theme.colors.textSecondary,
              }}
            >
              Loading...
            </div>
          ) : projects.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: 60,
                color: theme.colors.textSecondary,
              }}
            >
              <p style={{ fontSize: 18, marginBottom: 8 }}>No projects yet</p>
              <p style={{ fontSize: 14 }}>
                Create your first project to start writing!
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {projects.map((project) => (
                <div
                  key={project.id}
                  style={{
                    background: theme.colors.backgroundSecondary,
                    border: `1px solid ${theme.colors.border}`,
                    borderRadius: 12,
                    padding: 24,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'start',
                      marginBottom: 16,
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <h2
                        style={{
                          fontSize: 24,
                          fontWeight: 600,
                          color: theme.colors.text,
                          margin: 0,
                          marginBottom: 8,
                        }}
                      >
                        {project.title || 'Untitled Project'}
                      </h2>
                      
                      <div
                        style={{
                          fontSize: 14,
                          color: theme.colors.textSecondary,
                          display: 'flex',
                          gap: 16,
                          flexWrap: 'wrap',
                        }}
                      >
                        {project.genre && <span>📚 {project.genre}</span>}
                        <span>👥 {project.cast.length} characters</span>
                        <span>
                          📝 {project.scenes?.length || 0} scenes
                        </span>
                        <span>
                          Last updated:{' '}
                          {new Date(project.updatedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        onClick={() => navigate(`/project/${project.id}/play`)}
                        style={{
                          padding: '8px 16px',
                          background: theme.colors.primary,
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: 8,
                          fontSize: 14,
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        🎮 Play
                      </button>
                      
                      <button
                        onClick={() => navigate(`/project/${project.id}/write`)}
                        style={{
                          padding: '8px 16px',
                          background: theme.colors.backgroundTertiary,
                          color: theme.colors.text,
                          border: `1px solid ${theme.colors.border}`,
                          borderRadius: 8,
                          fontSize: 14,
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        ✍️ Write
                      </button>
                    </div>
                  </div>

                  {/* Scenes list */}
                  {project.scenes && project.scenes.length > 0 && (
                    <div
                      style={{
                        marginTop: 16,
                        paddingTop: 16,
                        borderTop: `1px solid ${theme.colors.border}`,
                      }}
                    >
                      <h3
                        style={{
                          fontSize: 14,
                          fontWeight: 600,
                          color: theme.colors.textSecondary,
                          marginBottom: 12,
                          textTransform: 'uppercase',
                          letterSpacing: 1,
                        }}
                      >
                        Scenes
                      </h3>
                      
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                          gap: 8,
                        }}
                      >
                        {project.scenes.map((scene) => (
                          <div
                            key={scene._id}
                            onClick={() => navigate(`/project/${project.id}/write`)}
                            style={{
                              padding: 12,
                              background: theme.colors.backgroundTertiary,
                              border: `1px solid ${theme.colors.border}`,
                              borderRadius: 8,
                              cursor: 'pointer',
                              transition: 'all 0.2s',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.borderColor = theme.colors.primary;
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.borderColor = theme.colors.border;
                            }}
                          >
                            <div
                              style={{
                                fontSize: 14,
                                fontWeight: 500,
                                color: theme.colors.text,
                                marginBottom: 4,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {scene.title || 'Untitled Scene'}
                            </div>
                            
                            <div
                              style={{
                                fontSize: 12,
                                color: theme.colors.textSecondary,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                              }}
                            >
                              <span>
                                {scene.isPublic ? '🌐 Public' : '🔒 Private'}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      <Footer />
    </div>
  );
}
