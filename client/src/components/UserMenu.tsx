import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function UserMenu() {
  const navigate = useNavigate();
  const { user, isAdmin, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setShowUserMenu(!showUserMenu)}
        style={{
          width: 40,
          height: 40,
          borderRadius: '50%',
          border: '2px solid #1766A3',
          background: '#1a1a1a',
          color: '#fff',
          fontSize: 20,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        title={user?.name || user?.email}
      >
        {user?.avatar || '👤'}
      </button>
      {showUserMenu && (
        <div
          style={{
            position: 'absolute',
            top: 48,
            right: 0,
            background: '#1a1a1a',
            border: '1px solid #333',
            borderRadius: 8,
            minWidth: 160,
            boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
            zIndex: 100,
          }}
        >
          <div
            style={{
              padding: '12px 16px',
              borderBottom: '1px solid #333',
              fontSize: 12,
              opacity: 0.6,
            }}
          >
            {user?.name || user?.email}
          </div>
          <button
            onClick={() => {
              navigate('/profile');
              setShowUserMenu(false);
            }}
            style={{
              width: '100%',
              padding: '12px 16px',
              background: 'none',
              border: 'none',
              color: '#fff',
              textAlign: 'left',
              cursor: 'pointer',
              fontSize: 14,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#333')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
          >
            👤 Profile
          </button>
          {isAdmin && (
            <button
              onClick={() => {
                navigate('/admin');
                setShowUserMenu(false);
              }}
              style={{
                width: '100%',
                padding: '12px 16px',
                background: 'none',
                border: 'none',
                color: '#fff',
                textAlign: 'left',
                cursor: 'pointer',
                fontSize: 14,
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = '#333')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
            >
              👑 Admin
            </button>
          )}
          <button
            onClick={() => {
              logout();
              setShowUserMenu(false);
              navigate('/login');
            }}
            style={{
              width: '100%',
              padding: '12px 16px',
              background: 'none',
              border: 'none',
              borderTop: '1px solid #333',
              color: '#ef4444',
              textAlign: 'left',
              cursor: 'pointer',
              fontSize: 14,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#333')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
          >
            🚪 Logout
          </button>
        </div>
      )}
    </div>
  );
}
