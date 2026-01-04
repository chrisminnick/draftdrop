import jwt from 'jsonwebtoken';
import { env } from './env.js';
import type { Request, Response, NextFunction } from 'express';

export type AuthedRequest = Request & {
  userId?: string;
  userRole?: string;
};

export function signToken(userId: string) {
  return jwt.sign({ userId }, env.JWT_SECRET, { expiresIn: '14d' });
}

export function requireAuth(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return res.status(401).json({ error: 'Missing token' });

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as { userId: string };
    req.userId = payload.userId;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

export function requireAdmin(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
) {
  // First verify authentication
  requireAuth(req, res, async () => {
    try {
      // Import User model dynamically to avoid circular dependencies
      const { User } = await import('./models/User.js');
      const user = await User.findById(req.userId);

      if (!user || user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      req.userRole = user.role;
      next();
    } catch (error) {
      return res.status(500).json({ error: 'Authorization check failed' });
    }
  });
}
