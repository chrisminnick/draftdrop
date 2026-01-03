import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, type Project } from '../db';

export function ProjectPickerPage() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    const allProjects = await db.projects
      .orderBy('updatedAt')
      .reverse()
      .toArray();
    setProjects(allProjects);
    setLoading(false);
  };

  const handleSelectProject = (projectId: string) => {
    navigate(`/project/${projectId}/play`);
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
                <button
                  key={project.id}
                  onClick={() => handleSelectProject(project.id)}
                  style={{
                    padding: '20px 24px',
                    background: '#1a1a1a',
                    border: '2px solid #333',
                    borderRadius: 12,
                    color: '#fff',
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#222';
                    e.currentTarget.style.borderColor = '#3b82f6';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#1a1a1a';
                    e.currentTarget.style.borderColor = '#333';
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
    </div>
  );
}
