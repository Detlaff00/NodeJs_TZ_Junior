import { AuthService } from '../../src/modules/auth/auth.service';
import { ApiError } from '../../src/utils/errors';

jest.mock('../../src/db/prisma', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
    refreshToken: {
      create: jest.fn(),
    },
  },
}));

jest.mock('../../src/utils/password', () => ({
  hashPassword: jest.fn(),
  verifyPassword: jest.fn(),
}));

const { prisma } = jest.requireMock('../../src/db/prisma');
const { verifyPassword } = jest.requireMock('../../src/utils/password');

describe('AuthService', () => {
  const service = new AuthService();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('throws conflict on duplicate email', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: '1' });

    await expect(
      service.register({
        firstName: 'A',
        lastName: 'B',
        middleName: 'C',
        birthDate: '2000-01-01',
        email: 'a@example.com',
        password: 'Pass12345',
      })
    ).rejects.toBeInstanceOf(ApiError);
  });

  it('throws forbidden on blocked user login', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: '1',
      email: 'a@example.com',
      passwordHash: 'hash',
      role: 'USER',
      status: 'BLOCKED',
    });

    await expect(service.login({ email: 'a@example.com', password: 'x' })).rejects.toBeInstanceOf(
      ApiError
    );
  });

  it('throws unauthorized on invalid password', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: '1',
      email: 'a@example.com',
      passwordHash: 'hash',
      role: 'USER',
      status: 'ACTIVE',
    });
    verifyPassword.mockResolvedValue(false);

    await expect(service.login({ email: 'a@example.com', password: 'wrong' })).rejects.toBeInstanceOf(
      ApiError
    );
  });
});
