import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AdminPage } from '../pages/AdminPage';

const navigate = vi.hoisted(() => vi.fn());

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'admin-id' }, token: 'admin-token', isAdmin: true }),
}));
vi.mock('../contexts/ThemeContext', () => ({
  useTheme: () => ({ theme: { colors: {} } }),
}));
vi.mock('react-router-dom', () => ({
  useNavigate: () => navigate,
}));

const users = [
  { _id: 'admin-id', email: 'admin@example.com', role: 'admin', createdAt: '2026-01-01' },
  { _id: 'other-id', email: 'user@example.com', role: 'user', createdAt: '2026-01-01' },
];

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async (url: string, options?: RequestInit) => {
    if (options?.method === 'PUT') {
      return { ok: true, json: async () => ({ message: 'Password updated' }) };
    }
    return {
      ok: true,
      json: async () => url.endsWith('/users') ? { users } : { stats: null },
    };
  }));
});

describe('admin password form', () => {
  it.each(users)('can change the password for $email', async (target) => {
    const user = userEvent.setup();
    render(<AdminPage />);
    const row = (await screen.findByText(target.email)).closest('tr');
    if (!row) throw new Error('User row not found');
    await user.click(within(row).getByRole('button', { name: 'Change password' }));
    await user.type(screen.getByLabelText('New password'), 'new-password');
    await user.type(screen.getByLabelText('Confirm password'), 'new-password');
    await user.click(screen.getByRole('button', { name: 'Save password' }));

    expect(await screen.findByRole('status')).toHaveTextContent(`Password updated for ${target.email}`);
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining(`/admin/users/${target._id}/password`),
      expect.objectContaining({
        method: 'PUT',
        body: JSON.stringify({ newPassword: 'new-password' }),
      })
    );
    expect(screen.queryByLabelText('New password')).not.toBeInTheDocument();
  });

  it('does not submit mismatched passwords', async () => {
    const user = userEvent.setup();
    render(<AdminPage />);
    const row = (await screen.findByText('user@example.com')).closest('tr');
    if (!row) throw new Error('User row not found');
    await user.click(within(row).getByRole('button', { name: 'Change password' }));
    await user.type(screen.getByLabelText('New password'), 'new-password');
    await user.type(screen.getByLabelText('Confirm password'), 'different-password');
    await user.click(screen.getByRole('button', { name: 'Save password' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Passwords do not match');
    expect(fetch).not.toHaveBeenCalledWith(
      expect.stringContaining('/password'),
      expect.anything()
    );
  });

  it('displays API errors without claiming success', async () => {
    vi.mocked(fetch).mockImplementation(async (url, options) => {
      if (options?.method === 'PUT') {
        return new Response(JSON.stringify({ error: 'User not found' }), { status: 404 });
      }
      return new Response(JSON.stringify(
        String(url).endsWith('/users') ? { users } : { stats: null }
      ), { status: 200 });
    });
    const user = userEvent.setup();
    render(<AdminPage />);
    const row = (await screen.findByText('user@example.com')).closest('tr');
    if (!row) throw new Error('User row not found');
    await user.click(within(row).getByRole('button', { name: 'Change password' }));
    await user.type(screen.getByLabelText('New password'), 'new-password');
    await user.type(screen.getByLabelText('Confirm password'), 'new-password');
    await user.click(screen.getByRole('button', { name: 'Save password' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('User not found');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
