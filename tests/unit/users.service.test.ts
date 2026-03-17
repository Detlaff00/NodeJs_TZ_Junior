import { UsersService } from '../../src/modules/users/users.service';
import { ApiError } from '../../src/utils/errors';

jest.mock('../../src/db/prisma', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      count: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
    },
    refreshToken: {
      updateMany: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

const { prisma } = jest.requireMock('../../src/db/prisma');

describe('UsersService', () => {
  const service = new UsersService();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('throws notFound when user missing', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(service.getById('missing-id')).rejects.toBeInstanceOf(ApiError);
  });

  it('lists users with pagination', async () => {
    prisma.$transaction.mockResolvedValue([
      2,
      [
        {
          id: '1',
          firstName: 'A',
          lastName: 'B',
          middleName: null,
          birthDate: new Date(),
          email: 'a@example.com',
          passwordHash: 'x',
          role: 'USER',
          status: 'ACTIVE',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
    ]);

    const result = await service.list(1, 20);
    expect(result.total).toBe(2);
    expect(result.data.length).toBe(1);
  });

  it('blocks user and revokes tokens', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: '1',
      firstName: 'A',
      lastName: 'B',
      middleName: null,
      birthDate: new Date(),
      email: 'a@example.com',
      passwordHash: 'x',
      role: 'USER',
      status: 'ACTIVE',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    prisma.$transaction.mockResolvedValue([{}, {}]);

    const result = await service.blockUser('1');
    expect(result.status).toBe('BLOCKED');
  });
});
