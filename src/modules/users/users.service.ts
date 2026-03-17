import { prisma } from '../../db/prisma';
import { notFound } from '../../utils/errors';

export class UsersService {
  async getById(id: string) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw notFound('User not found');
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash, ...publicUser } = user;
    return publicUser;
  }

  async list(page: number, limit: number) {
    const skip = (page - 1) * limit;
    const [total, users] = await prisma.$transaction([
      prisma.user.count(),
      prisma.user.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const data = users.map(({ passwordHash, ...user }) => user);

    return {
      data,
      page,
      limit,
      total,
    };
  }

  async blockUser(id: string) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw notFound('User not found');
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id },
        data: { status: 'BLOCKED' },
      }),
      prisma.refreshToken.updateMany({
        where: { userId: id, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);

    const { passwordHash, ...publicUser } = user;
    return { ...publicUser, status: 'BLOCKED' as const };
  }

  async unblockUser(id: string) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw notFound('User not found');
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { status: 'ACTIVE' },
    });

    const { passwordHash, ...publicUser } = updated;
    return publicUser;
  }
}
