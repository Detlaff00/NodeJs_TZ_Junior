import 'dotenv/config';

import request from 'supertest';

import { prisma, prismaPool } from '../../src/db/prisma';
import app from '../../src/app';

const hasDb = Boolean(process.env.DATABASE_URL);

const describeIf = hasDb ? describe : describe.skip;

describeIf('Auth E2E', () => {
  const email = `test_${Date.now()}@example.com`;
  const password = 'StrongPass123';

  afterAll(async () => {
    await prisma.refreshToken.deleteMany({
      where: { user: { email } },
    });
    await prisma.user.deleteMany({ where: { email } });
    await prisma.$disconnect();
    await prismaPool.end();
  });

  it('registers, logs in, refreshes and logs out', async () => {
    const registerRes = await request(app).post('/auth/register').send({
      firstName: 'Test',
      lastName: 'User',
      middleName: 'T',
      birthDate: '1990-01-01',
      email,
      password,
    });

    expect(registerRes.status).toBe(201);
    expect(registerRes.body.accessToken).toBeDefined();
    expect(registerRes.body.refreshToken).toBeDefined();

    const loginRes = await request(app).post('/auth/login').send({ email, password });
    expect(loginRes.status).toBe(200);

    const refreshRes = await request(app)
      .post('/auth/refresh')
      .send({ refreshToken: loginRes.body.refreshToken });
    expect(refreshRes.status).toBe(200);

    const logoutRes = await request(app)
      .post('/auth/logout')
      .send({ refreshToken: refreshRes.body.refreshToken });
    expect(logoutRes.status).toBe(204);
  });
});
