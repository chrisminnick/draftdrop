// @vitest-environment node
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import express from 'express';
import bcrypt from 'bcrypt';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { adminRoutes } from '../../../server/src/routes/adminRoutes';
import { signToken } from '../../../server/src/auth';
import { User } from '../../../server/src/models/User';

vi.mock('../../../server/src/models/User', () => ({
  User: {
    findById: vi.fn(),
    findByIdAndUpdate: vi.fn(),
  },
}));

const adminId = '507f1f77bcf86cd799439011';
const otherId = '507f1f77bcf86cd799439012';
let server: Server;
let baseUrl: string;

beforeAll(async () => {
  const app = express();
  app.use(express.json());
  app.use('/admin', adminRoutes);
  server = await new Promise<Server>((resolve) => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
});

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(User.findById).mockResolvedValue({ role: 'admin' });
  vi.mocked(User.findByIdAndUpdate).mockResolvedValue({ _id: otherId });
});

function changePassword(userId: string, newPassword: string, token?: string) {
  return fetch(`${baseUrl}/admin/users/${userId}/password`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ newPassword }),
  });
}

describe('admin password changes', () => {
  it('rejects unauthenticated and non-admin users', async () => {
    expect((await changePassword(otherId, 'new-password')).status).toBe(401);
    vi.mocked(User.findById).mockResolvedValue({ role: 'user' });
    expect((await changePassword(otherId, 'new-password', signToken(adminId))).status).toBe(403);
    expect(User.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it.each([adminId, otherId])('updates user %s and clears old reset links', async (userId) => {
    const response = await changePassword(userId, 'new-password', signToken(adminId));
    expect(response.status).toBe(200);
    const [updatedId, update] = vi.mocked(User.findByIdAndUpdate).mock.calls[0];
    expect(updatedId).toBe(userId);
    if (!update || !('$set' in update) || !update.$set) {
      throw new Error('Password update not found');
    }
    expect(update.$set.resetToken).toBeNull();
    expect(update.$set.resetTokenExpiry).toBeNull();
    expect(await bcrypt.compare('new-password', update.$set.passwordHash)).toBe(true);
    expect(JSON.stringify(await response.json())).not.toContain('passwordHash');
  });

  it('rejects invalid passwords and IDs, and reports a missing user', async () => {
    const token = signToken(adminId);
    expect((await changePassword(otherId, 'short', token)).status).toBe(400);
    expect((await changePassword(otherId, 'é'.repeat(37), token)).status).toBe(400);
    expect((await changePassword('bad-id', 'new-password', token)).status).toBe(400);
    expect(User.findByIdAndUpdate).not.toHaveBeenCalled();
    vi.mocked(User.findByIdAndUpdate).mockResolvedValue(null);
    expect((await changePassword(otherId, 'new-password', token)).status).toBe(404);
  });
});
