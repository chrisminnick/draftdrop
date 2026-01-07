import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';

type SiteNavProps = {
  currentPage?: 'play' | 'write' | 'projects';
  showTabs?: boolean;
  projectId?: string;
  showInbox?: boolean;
  onToggleInbox?: () => void;
  inboxCount?: number;
  userMenu?: React.ReactNode;
};

export function SiteNav({
  currentPage,
  showTabs = false,
  projectId,
  showInbox: isInboxOpen,
  onToggleInbox,
  inboxCount = 0,
  userMenu,
}: SiteNavProps) {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isMobile = window.innerWidth <= 768;

  return (
    <header
      style={{
        padding: '16px 24px',
        borderBottom: `1px solid ${theme.colors.border}`,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        position: 'relative',
      }}
    >
      {/* Left: Home */}
      <div>
        <button
          onClick={() => navigate('/')}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 40,
            height: 40,
            borderRadius: 8,
            background: theme.colors.backgroundSecondary,
            color: theme.colors.text,
            border: 'none',
            cursor: 'pointer',
            fontSize: 20,
          }}
          title="Home"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            stroke="currentColor"
            aria-hidden="true"
            data-slot="icon"
            style={{ width: 20, height: 20 }}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
            ></path>
          </svg>
        </button>
      </div>

      {/* Right: Navigation */}
      {isMobile ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 40,
              height: 40,
              borderRadius: 8,
              background: theme.colors.backgroundSecondary,
              color: theme.colors.text,
              border: 'none',
              cursor: 'pointer',
              fontSize: 20,
            }}
            title="Menu"
          >
            ☰
          </button>

          {/* User Menu (outside dropdown) */}
          {userMenu}

          {/* Mobile Dropdown Menu */}
          {mobileMenuOpen && (
            <div
              style={{
                position: 'absolute',
                top: 60,
                right: 24,
                background: theme.colors.background,
                border: `1px solid ${theme.colors.border}`,
                borderRadius: 8,
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                zIndex: 1000,
                minWidth: 200,
              }}
            >
              {showTabs && projectId && (
                <>
                  <button
                    onClick={() => {
                      navigate(`/project/${projectId}/play`);
                      setMobileMenuOpen(false);
                    }}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      background:
                        currentPage === 'play'
                          ? theme.colors.primary
                          : 'transparent',
                      color:
                        currentPage === 'play' ? '#ffffff' : theme.colors.text,
                      border: 'none',
                      borderBottom: `1px solid ${theme.colors.border}`,
                      cursor: 'pointer',
                      fontWeight: 600,
                      fontSize: 14,
                      textAlign: 'left',
                    }}
                  >
                    🎮 Play
                  </button>
                  <button
                    onClick={() => {
                      navigate(`/project/${projectId}/write`);
                      setMobileMenuOpen(false);
                    }}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      background:
                        currentPage === 'write'
                          ? theme.colors.primary
                          : 'transparent',
                      color:
                        currentPage === 'write'
                          ? '#ffffff'
                          : theme.colors.text,
                      border: 'none',
                      borderBottom: `1px solid ${theme.colors.border}`,
                      cursor: 'pointer',
                      fontWeight: 600,
                      fontSize: 14,
                      textAlign: 'left',
                    }}
                  >
                    ✍️ Write
                  </button>
                  <button
                    onClick={() => {
                      navigate('/projects');
                      setMobileMenuOpen(false);
                    }}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      background:
                        currentPage === 'projects'
                          ? theme.colors.primary
                          : 'transparent',
                      color:
                        currentPage === 'projects'
                          ? '#ffffff'
                          : theme.colors.text,
                      border: 'none',
                      borderBottom: `1px solid ${theme.colors.border}`,
                      cursor: 'pointer',
                      fontWeight: 600,
                      fontSize: 14,
                      textAlign: 'left',
                    }}
                  >
                    📁 Projects
                  </button>
                  {onToggleInbox && (
                    <button
                      onClick={() => {
                        onToggleInbox();
                        setMobileMenuOpen(false);
                      }}
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        background: isInboxOpen
                          ? theme.colors.primary
                          : 'transparent',
                        color: isInboxOpen ? '#ffffff' : theme.colors.text,
                        border: 'none',
                        cursor: 'pointer',
                        fontWeight: 600,
                        fontSize: 14,
                        textAlign: 'left',
                        position: 'relative',
                      }}
                    >
                      📥 Inbox
                      {inboxCount > 0 && (
                        <span
                          style={{
                            marginLeft: 8,
                            background: theme.colors.error,
                            color: '#ffffff',
                            borderRadius: 12,
                            padding: '2px 6px',
                            fontSize: 11,
                            fontWeight: 700,
                          }}
                        >
                          {inboxCount}
                        </span>
                      )}
                    </button>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      ) : (
        /* Desktop Navigation */
        <div
          style={{
            display: 'flex',
            gap: 12,
            alignItems: 'center',
          }}
        >
          {showTabs && projectId && (
            <>
              {/* Play Tab */}
              <button
                onClick={() => navigate(`/project/${projectId}/play`)}
                style={{
                  padding: '8px 20px',
                  background:
                    currentPage === 'play'
                      ? theme.colors.primary
                      : 'transparent',
                  color: currentPage === 'play' ? '#ffffff' : theme.colors.text,
                  border: 'none',
                  borderRadius: 8,
                  cursor: currentPage === 'play' ? 'default' : 'pointer',
                  fontWeight: 600,
                  fontSize: 14,
                }}
              >
                🎮 Play
              </button>

              {/* Write Tab */}
              <button
                onClick={() => navigate(`/project/${projectId}/write`)}
                style={{
                  padding: '8px 20px',
                  background:
                    currentPage === 'write'
                      ? theme.colors.primary
                      : 'transparent',
                  color:
                    currentPage === 'write' ? '#ffffff' : theme.colors.text,
                  border: 'none',
                  borderRadius: 8,
                  cursor: currentPage === 'write' ? 'default' : 'pointer',
                  fontWeight: 600,
                  fontSize: 14,
                }}
              >
                ✍️ Write
              </button>

              {/* Project Tab */}
              <button
                onClick={() => navigate('/projects')}
                style={{
                  padding: '8px 20px',
                  background:
                    currentPage === 'projects'
                      ? theme.colors.primary
                      : 'transparent',
                  color:
                    currentPage === 'projects' ? '#ffffff' : theme.colors.text,
                  border: 'none',
                  borderRadius: 8,
                  cursor: currentPage === 'projects' ? 'default' : 'pointer',
                  fontWeight: 600,
                  fontSize: 14,
                }}
              >
                📁 Projects
              </button>

              {/* Inbox Button */}
              {onToggleInbox && (
                <button
                  onClick={onToggleInbox}
                  style={{
                    padding: '8px 20px',
                    background: isInboxOpen
                      ? theme.colors.primary
                      : theme.colors.backgroundSecondary,
                    color: isInboxOpen ? '#ffffff' : theme.colors.text,
                    border: 'none',
                    borderRadius: 8,
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: 14,
                    position: 'relative',
                  }}
                >
                  📥 Inbox
                  {inboxCount > 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: -6,
                        right: -6,
                        background: theme.colors.error,
                        color: '#ffffff',
                        borderRadius: 12,
                        padding: '2px 6px',
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      {inboxCount}
                    </span>
                  )}
                </button>
              )}
            </>
          )}

          {userMenu}
        </div>
      )}
    </header>
  );
}
