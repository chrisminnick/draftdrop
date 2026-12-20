import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  createdAt: string;
  projectCount?: number;
  hasCompletedTutorial?: boolean;
}

interface Stats {
  totalUsers: number;
  totalAdmins: number;
  totalProjects: number;
  recentUsers: number;
  averageProjectsPerUser: string;
}

export function AdminPage() {
  const { user, token, isAdmin } = useAuth();
  const { theme } = useTheme();
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [passwordUser, setPasswordUser] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAdmin) {
      navigate('/');
      return;
    }

    fetchData();
  }, [isAdmin, navigate]);

  const fetchData = async () => {
    try {
      const [usersRes, statsRes] = await Promise.all([
        fetch(`${API_URL}/admin/users`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/admin/stats`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (usersRes.ok) {
        const usersData = await usersRes.json();
        // Map _id to id for client compatibility
        setUsers(usersData.users.map((u: any) => ({ ...u, id: u._id })));
      }

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData.stats);
      }
    } catch (err) {
      setError('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (
    userId: string,
    newRole: 'user' | 'admin'
  ) => {
    try {
      const response = await fetch(`${API_URL}/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: newRole }),
      });

      if (response.ok) {
        await fetchData();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to update role');
      }
    } catch (err) {
      alert('Failed to update role');
    }
  };

  const handleDeleteUser = async (userId: string, userEmail: string) => {
    if (
      !confirm(
        `Are you sure you want to delete ${userEmail}? This will also delete all their projects.`
      )
    ) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        await fetchData();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to delete user');
      }
    } catch (err) {
      alert('Failed to delete user');
    }
  };

  const selectPasswordUser = (selected: User | null) => {
    setPasswordUser(selected);
    setNewPassword('');
    setConfirmPassword('');
    setPasswordError('');
    setPasswordMessage('');
  };

  const handlePasswordChange = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!passwordUser || savingPassword) return;
    setPasswordError('');

    if (newPassword.length < 8) {
      setPasswordError('Password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }

    setSavingPassword(true);
    try {
      const response = await fetch(
        `${API_URL}/admin/users/${passwordUser.id}/password`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ newPassword }),
        }
      );
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || 'Failed to update password');
      }
      const email = passwordUser.email;
      selectPasswordUser(null);
      setPasswordMessage(`Password updated for ${email}`);
    } catch (err) {
      setPasswordError(
        err instanceof Error ? err.message : 'Failed to update password'
      );
    } finally {
      setSavingPassword(false);
    }
  };

  const handleTutorialToggle = async (
    userId: string,
    currentStatus: boolean
  ) => {
    try {
      const response = await fetch(
        `${API_URL}/admin/users/${userId}/tutorial`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ hasCompletedTutorial: !currentStatus }),
        }
      );

      if (response.ok) {
        await fetchData();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to update tutorial status');
      }
    } catch (err) {
      alert('Failed to update tutorial status');
    }
  };

  const handleResetAllTutorials = async () => {
    if (
      !confirm(
        'Are you sure you want to reset the tutorial for ALL users? This will make the tutorial show up again for everyone.'
      )
    ) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/admin/tutorial/reset-all`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const result = await response.json();
        alert(`Tutorial reset for ${result.modifiedCount} users`);
        await fetchData();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to reset tutorials');
      }
    } catch (err) {
      alert('Failed to reset tutorials');
    }
  };

  if (!isAdmin) {
    return null;
  }

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: theme.background,
          color: theme.text,
        }}
      >
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: theme.background,
        padding: '40px 20px',
      }}
    >
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div
          style={{
            marginBottom: '24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <h1 style={{ fontSize: '32px', fontWeight: 700, color: theme.text }}>
            👑 Admin Dashboard
          </h1>
          <button
            onClick={() => navigate('/')}
            style={{
              padding: '8px 16px',
              background: theme.textMuted,
              color: theme.background,
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
            }}
          >
            Back to Projects
          </button>
        </div>

        {error && (
          <div
            style={{
              padding: '16px',
              marginBottom: '24px',
              background: theme.error + '20',
              color: theme.error,
              borderRadius: '8px',
            }}
          >
            {error}
          </div>
        )}

        {passwordMessage && (
          <div
            role="status"
            style={{ marginBottom: '24px', color: theme.colors.success }}
          >
            {passwordMessage}
          </div>
        )}

        {/* Stats Cards */}
        {stats && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
              marginBottom: '32px',
            }}
          >
            <div
              style={{
                background: theme.surface,
                padding: '24px',
                borderRadius: '12px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              }}
            >
              <div
                style={{
                  fontSize: '14px',
                  color: theme.textMuted,
                  marginBottom: '8px',
                }}
              >
                Total Users
              </div>
              <div
                style={{
                  fontSize: '32px',
                  fontWeight: 700,
                  color: theme.primary,
                }}
              >
                {stats.totalUsers}
              </div>
            </div>
            <div
              style={{
                background: theme.surface,
                padding: '24px',
                borderRadius: '12px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              }}
            >
              <div
                style={{
                  fontSize: '14px',
                  color: theme.textMuted,
                  marginBottom: '8px',
                }}
              >
                Admins
              </div>
              <div
                style={{
                  fontSize: '32px',
                  fontWeight: 700,
                  color: theme.secondary,
                }}
              >
                {stats.totalAdmins}
              </div>
            </div>
            <div
              style={{
                background: theme.surface,
                padding: '24px',
                borderRadius: '12px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              }}
            >
              <div
                style={{
                  fontSize: '14px',
                  color: theme.textMuted,
                  marginBottom: '8px',
                }}
              >
                Total Projects
              </div>
              <div
                style={{
                  fontSize: '32px',
                  fontWeight: 700,
                  color: theme.accent,
                }}
              >
                {stats.totalProjects}
              </div>
            </div>
            <div
              style={{
                background: theme.surface,
                padding: '24px',
                borderRadius: '12px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              }}
            >
              <div
                style={{
                  fontSize: '14px',
                  color: theme.textMuted,
                  marginBottom: '8px',
                }}
              >
                New (30 days)
              </div>
              <div
                style={{
                  fontSize: '32px',
                  fontWeight: 700,
                  color: theme.warning,
                }}
              >
                {stats.recentUsers}
              </div>
            </div>
          </div>
        )}

        {/* Users Table */}
        <div
          style={{
            background: theme.surface,
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '16px',
            }}
          >
            <h2
              style={{
                fontSize: '20px',
                fontWeight: 600,
                margin: 0,
                color: theme.text,
              }}
            >
              All Users
            </h2>
            <button
              onClick={handleResetAllTutorials}
              style={{
                padding: '8px 16px',
                background: theme.warning,
                color: theme.surface,
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 600,
              }}
            >
              🔄 Reset All Tutorials
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${theme.border}` }}>
                  <th
                    style={{
                      padding: '12px',
                      textAlign: 'left',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: theme.text,
                    }}
                  >
                    Email
                  </th>
                  <th
                    style={{
                      padding: '12px',
                      textAlign: 'left',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: theme.text,
                    }}
                  >
                    Name
                  </th>
                  <th
                    style={{
                      padding: '12px',
                      textAlign: 'left',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: theme.text,
                    }}
                  >
                    Role
                  </th>
                  <th
                    style={{
                      padding: '12px',
                      textAlign: 'center',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: theme.text,
                    }}
                  >
                    Tutorial
                  </th>
                  <th
                    style={{
                      padding: '12px',
                      textAlign: 'left',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: theme.text,
                    }}
                  >
                    Joined
                  </th>
                  <th
                    style={{
                      padding: '12px',
                      textAlign: 'right',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: theme.text,
                    }}
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr
                    key={u.id}
                    style={{ borderBottom: `1px solid ${theme.border}` }}
                  >
                    <td
                      style={{
                        padding: '12px',
                        fontSize: '14px',
                        color: theme.text,
                      }}
                    >
                      {u.email}
                    </td>
                    <td
                      style={{
                        padding: '12px',
                        fontSize: '14px',
                        color: theme.text,
                      }}
                    >
                      {u.name || '—'}
                    </td>
                    <td style={{ padding: '12px', fontSize: '14px' }}>
                      <select
                        value={u.role}
                        onChange={(e) =>
                          handleRoleChange(
                            u.id,
                            e.target.value as 'user' | 'admin'
                          )
                        }
                        disabled={u.id === user?.id}
                        style={{
                          padding: '4px 8px',
                          border: `1px solid ${theme.border}`,
                          borderRadius: '4px',
                          fontSize: '14px',
                          background:
                            u.role === 'admin' ? theme.accent : theme.primary,
                          color: theme.surface,
                          cursor: u.id === user?.id ? 'not-allowed' : 'pointer',
                        }}
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={u.hasCompletedTutorial || false}
                        onChange={() =>
                          handleTutorialToggle(
                            u.id,
                            u.hasCompletedTutorial || false
                          )
                        }
                        title={
                          u.hasCompletedTutorial
                            ? 'Tutorial completed - uncheck to reset'
                            : 'Tutorial not completed'
                        }
                        style={{
                          width: '18px',
                          height: '18px',
                          cursor: 'pointer',
                        }}
                      />
                    </td>
                    <td
                      style={{
                        padding: '12px',
                        fontSize: '14px',
                        color: theme.text,
                      }}
                    >
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '12px', textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={() => selectPasswordUser(u)}
                        disabled={savingPassword}
                        style={{
                          padding: '6px 12px',
                          marginRight: '8px',
                          background: theme.colors.primary,
                          color: theme.colors.primaryText,
                          border: 'none',
                          borderRadius: '4px',
                          fontSize: '12px',
                          cursor: savingPassword ? 'not-allowed' : 'pointer',
                        }}
                      >
                        Change password
                      </button>
                      <button
                        onClick={() => handleDeleteUser(u.id, u.email)}
                        disabled={u.id === user?.id}
                        style={{
                          padding: '6px 12px',
                          background:
                            u.id === user?.id ? theme.textMuted : theme.error,
                          color: theme.surface,
                          border: 'none',
                          borderRadius: '4px',
                          fontSize: '12px',
                          cursor: u.id === user?.id ? 'not-allowed' : 'pointer',
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {passwordUser && (
            <form
              key={passwordUser.id}
              onSubmit={handlePasswordChange}
              style={{
                marginTop: '24px',
                maxWidth: '400px',
                padding: '16px',
                background: theme.colors.backgroundSecondary,
                borderRadius: '6px',
              }}
            >
              <h3 style={{ color: theme.colors.text }}>
                Change password for {passwordUser.email}
              </h3>
              {passwordError && (
                <p role="alert" style={{ color: theme.colors.error }}>
                  {passwordError}
                </p>
              )}
              <label
                htmlFor="admin-new-password"
                style={{ display: 'block', color: theme.colors.text }}
              >
                New password
              </label>
              <input
                id="admin-new-password"
                type="password"
                autoComplete="new-password"
                autoFocus
                required
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                disabled={savingPassword}
                style={{
                  display: 'block',
                  width: '100%',
                  marginBottom: '12px',
                  padding: '8px',
                }}
              />
              <label
                htmlFor="admin-confirm-password"
                style={{ display: 'block', color: theme.colors.text }}
              >
                Confirm password
              </label>
              <input
                id="admin-confirm-password"
                type="password"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                disabled={savingPassword}
                style={{
                  display: 'block',
                  width: '100%',
                  marginBottom: '12px',
                  padding: '8px',
                }}
              />
              <p style={{ color: theme.colors.textSecondary, fontSize: '14px' }}>
                Use at least 8 characters and no more than 72 UTF-8 bytes.
              </p>
              <button type="submit" disabled={savingPassword}>
                {savingPassword ? 'Saving...' : 'Save password'}
              </button>{' '}
              <button
                type="button"
                onClick={() => selectPasswordUser(null)}
                disabled={savingPassword}
              >
                Cancel
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
