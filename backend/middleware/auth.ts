import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from './errorHandler';
import User from '../models/User';

export interface AuthRequest extends Request {
  user?: any;
}

const USER_CACHE_TTL_MS = 10_000;
const userCache = new Map<string, { user: any; expiresAt: number }>();

export const invalidateUserCache = (userId?: string | { toString(): string }) => {
  if (!userId) return;
  userCache.delete(userId.toString());
};

export const protect = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    let token: string | undefined;

    // Check for token in Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return next(new AppError('Not authorized to access this route', 401));
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default-secret') as any;
    const cacheKey = decoded?.id?.toString();
    const now = Date.now();

    // Serve cached lean user if within TTL
    if (cacheKey) {
      const cached = userCache.get(cacheKey);
      if (cached && cached.expiresAt > now) {
        req.user = cached.user;
        return next();
      }
      if (cached) {
        userCache.delete(cacheKey);
      }
    }

    // Get lean user from token (skips full Mongoose hydration)
    const user = await User.findById(decoded.id).select('-password').lean();

    if (!user) {
      return next(new AppError('User no longer exists', 401));
    }

    if (cacheKey) {
      userCache.set(cacheKey, { user, expiresAt: now + USER_CACHE_TTL_MS });
    }

    req.user = user;
    next();
  } catch (error) {
    return next(new AppError('Not authorized to access this route', 401));
  }
};

// Alias for compatibility
export const authenticateToken = protect;



