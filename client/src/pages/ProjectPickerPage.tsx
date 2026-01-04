import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { type Project } from '../db';
import { ProjectSettingsModal } from '../components/ProjectSettingsModal';
import { useAuth } from '../contexts/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export function ProjectPickerPage() {
  const navigate = useNavigate();
  const { user, isAdmin, token } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  useEffect(() => {
    loadProjects();
  }, [token]);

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
        minHeight: '100vh',
        background: '#0a0a0a',
        color: '#fff',
        padding: '40px 20px',
      }}
    >
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        {/* User Menu */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 12,
            marginBottom: 24,
          }}
        >
          <button
            onClick={() => navigate('/profile')}
            style={{
              padding: '8px 16px',
              background: '#333',
              color: '#fff',
              border: 'none',
              borderRadius: 6,
              cursor: 'pointer',
              fontSize: 14,
            }}
          >
            👤 {user?.name || user?.email}
          </button>
          {isAdmin && (
            <button
              onClick={() => navigate('/admin')}
              style={{
                padding: '8px 16px',
                background: '#764ba2',
                color: '#fff',
                border: 'none',
                borderRadius: 6,
                cursor: 'pointer',
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              👑 Admin
            </button>
          )}
        </div>

        {/* Header */}
        <div style={{ marginBottom: 48, textAlign: 'center' }}>
          <h1
            style={{
              fontSize: 48,
              fontWeight: 700,
              margin: 0,
              marginBottom: 12,
              background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            NovelToy
          </h1>
          <p style={{ fontSize: 18, opacity: 0.7, margin: 0 }}>
            Writing as play
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div
            style={{
              padding: '16px',
              marginBottom: '24px',
              background: '#fee',
              color: '#c00',
              borderRadius: '8px',
              textAlign: 'center',
            }}
          >
            {error}
          </div>
        )}

        {/* New Project Button */}
        <button
          onClick={() => navigate('/new-project')}
          style={{
            width: '100%',
            padding: '24px',
            background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
            color: '#fff',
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
          }}
        >
          <span style={{ fontSize: 24 }}>+</span>
          New Project
        </button>

        {/* Projects List */}
        {projects.length > 0 ? (
          <div>
            <h2
              style={{
                fontSize: 14,
                textTransform: 'uppercase',
                letterSpacing: 1,
                opacity: 0.6,
                marginBottom: 16,
              }}
            >
              Your Projects
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {projects.map((project) => (
                <div
                  key={project.id}
                  style={{
                    position: 'relative',
                    padding: '20px 24px',
                    background: '#1a1a1a',
                    border: '2px solid #333',
                    borderRadius: 12,
                    color: '#fff',
                    transition: 'all 0.2s',
                  }}
                >
                  <button
                    onClick={() => handleSelectProject(project.id)}
                    style={{
                      width: '100%',
                      background: 'none',
                      border: 'none',
                      color: '#fff',
                      textAlign: 'left',
                      cursor: 'pointer',
                      padding: 0,
                      paddingRight: '40px',
                    }}
                  >
                    <div
                      style={{ fontSize: 20, fontWeight: 600, marginBottom: 8 }}
                    >
                      {project.title || 'Untitled Project'}
                    </div>
                    <div
                      style={{
                        fontSize: 14,
                        opacity: 0.6,
                        display: 'flex',
                        gap: 16,
                      }}
                    >
                      {project.genre && <span>Genre: {project.genre}</span>}
                      <span>{project.cast.length} characters</span>
                      <span>{project.sceneOrder.length} scenes</span>
                    </div>
                    <div style={{ fontSize: 12, opacity: 0.4, marginTop: 8 }}>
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
                      color: '#999',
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
              opacity: 0.5,
            }}
          >
            <p style={{ fontSize: 18, marginBottom: 8 }}>No projects yet</p>
            <p style={{ fontSize: 14 }}>
              Create your first project to start playing!
            </p>
          </div>
        )}
      </div>

      {/* Project Settings Modal */}
      {editingProject && (
        <ProjectSettingsModal
          project={editingProject}
          onSave={async (
            updates: Partial<Pick<Project, 'title' | 'genre'>>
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
