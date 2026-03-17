import { NextFunction, Request, Response } from 'express';

import { prisma } from '../db/prisma';
import { forbidden, unauthorized } from '../utils/errors';
import { verifyAccessToken } from '../utils/tokens';

export type AuthUser = {
  id: string;
  role: 'ADMIN' | 'USER';
};

export async function auth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(unauthorized('Missing Bearer token'));
  }

  const token = header.replace('Bearer ', '').trim();
  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.sub, role: payload.role };
    return next();
  } catch {
    return next(unauthorized('Invalid or expired token'));
  }
}

export function requireRole(role: AuthUser['role']) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || req.user.role !== role) {
      return next(forbidden('Insufficient permissions'));
    }
    return next();
  };
}

export function selfOrAdmin(paramKey: string) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(unauthorized('Unauthorized'));
    }
    if (req.user.role === 'ADMIN') {
      return next();
    }
    if (req.params[paramKey] !== req.user.id) {
      return next(forbidden('Forbidden'));
    }
    return next();
  };
}

export async function requireActiveUser(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) {
    return next(unauthorized('Unauthorized'));
  }

  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) {
    return next(unauthorized('User not found'));
  }
  if (user.status !== 'ACTIVE') {
    return next(forbidden('User is blocked'));
  }

  return next();
}
