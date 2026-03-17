import crypto from 'crypto';

import jwt from 'jsonwebtoken';

import { Prisma, User } from '@prisma/client';

import { prisma } from '../../db/prisma';
import { badRequest, conflict, forbidden, unauthorized } from '../../utils/errors';
import { hashToken } from '../../utils/hash';
import { hashPassword, verifyPassword } from '../../utils/password';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/tokens';

export type PublicUser = Omit<User, 'passwordHash'>;

type RegisterInput = {
  firstName: string;
  lastName: string;
  middleName?: string;
  birthDate: string;
  email: string;
  password: string;
};

type LoginInput = {
  email: string;
  password: string;
};

function toPublicUser(user: User): PublicUser {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...publicUser } = user;
  return publicUser;
}

async function issueTokens(user: User) {
  const accessToken = signAccessToken({ sub: user.id, role: user.role });

  const tokenId = crypto.randomUUID();
  const refreshToken = signRefreshToken({ sub: user.id, tokenId });
  const decoded = jwt.decode(refreshToken) as jwt.JwtPayload | null;
  if (!decoded?.exp) {
    throw badRequest('Invalid refresh token payload');
  }

  const expiresAt = new Date(decoded.exp * 1000);
  const tokenHash = hashToken(refreshToken);

  await prisma.refreshToken.create({
    data: {
      id: tokenId,
      userId: user.id,
      tokenHash,
      expiresAt,
    },
  });

  return { accessToken, refreshToken };
}

export class AuthService {
  async register(input: RegisterInput) {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
      throw conflict('Email already exists');
    }

    const birthDate = new Date(input.birthDate);
    if (Number.isNaN(birthDate.getTime())) {
      throw badRequest('Invalid birthDate');
    }

    const passwordHash = await hashPassword(input.password);

    const user = await prisma.user.create({
      data: {
        firstName: input.firstName,
        lastName: input.lastName,
        middleName: input.middleName ?? null,
        birthDate,
        email: input.email,
        passwordHash,
        role: 'USER',
        status: 'ACTIVE',
      },
    });

    const tokens = await issueTokens(user);

    return { user: toPublicUser(user), ...tokens };
  }

  async login(input: LoginInput) {
    const user = await prisma.user.findUnique({ where: { email: input.email } });
    if (!user) {
      throw unauthorized('Invalid credentials');
    }

    if (user.status !== 'ACTIVE') {
      throw forbidden('User is blocked');
    }

    const valid = await verifyPassword(input.password, user.passwordHash);
    if (!valid) {
      throw unauthorized('Invalid credentials');
    }

    const tokens = await issueTokens(user);

    return { user: toPublicUser(user), ...tokens };
  }

  async refresh(refreshToken: string) {
    let payload: { sub: string; tokenId: string };
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw unauthorized('Invalid refresh token');
    }

    const token = await prisma.refreshToken.findUnique({ where: { id: payload.tokenId } });
    if (!token || token.userId !== payload.sub) {
      throw unauthorized('Invalid refresh token');
    }
    if (token.revokedAt) {
      throw unauthorized('Refresh token revoked');
    }
    if (token.expiresAt < new Date()) {
      throw unauthorized('Refresh token expired');
    }

    const incomingHash = hashToken(refreshToken);
    if (incomingHash !== token.tokenHash) {
      throw unauthorized('Invalid refresh token');
    }

    await prisma.refreshToken.update({
      where: { id: token.id },
      data: { revokedAt: new Date() },
    });

    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) {
      throw unauthorized('User not found');
    }
    if (user.status !== 'ACTIVE') {
      throw forbidden('User is blocked');
    }

    const tokens = await issueTokens(user);

    return { user: toPublicUser(user), ...tokens };
  }

  async logout(refreshToken: string) {
    try {
      const payload = verifyRefreshToken(refreshToken);
      await prisma.refreshToken.updateMany({
        where: { id: payload.tokenId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        throw error;
      }
    }
  }
}
