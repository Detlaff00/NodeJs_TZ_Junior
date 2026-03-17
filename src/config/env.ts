import 'dotenv/config';

export type Env = {
  port: number;
  databaseUrl: string;
  jwtAccessSecret: string;
  jwtRefreshSecret: string;
  jwtAccessExpiresIn: string;
  jwtRefreshExpiresIn: string;
  bcryptSaltRounds: number;
};

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing env var: ${name}`);
  }
  return value;
}

export const env: Env = {
  port: Number(process.env.PORT || 3000),
  databaseUrl: requireEnv('DATABASE_URL'),
  jwtAccessSecret: requireEnv('JWT_ACCESS_SECRET'),
  jwtRefreshSecret: requireEnv('JWT_REFRESH_SECRET'),
  jwtAccessExpiresIn: requireEnv('JWT_ACCESS_EXPIRES_IN'),
  jwtRefreshExpiresIn: requireEnv('JWT_REFRESH_EXPIRES_IN'),
  bcryptSaltRounds: Number(process.env.BCRYPT_SALT_ROUNDS || 12),
};
