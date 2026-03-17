import { z } from 'zod';

const nameSchema = z.string().min(1).max(100);

export const registerSchema = z.object({
  body: z.object({
    firstName: nameSchema,
    lastName: nameSchema,
    middleName: z.string().min(1).max(100).optional(),
    birthDate: z
      .string()
      .refine((value) => !Number.isNaN(Date.parse(value)), 'birthDate must be ISO date'),
    email: z.string().email().transform((value) => value.toLowerCase()),
    password: z.string().min(8),
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional(),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email().transform((value) => value.toLowerCase()),
    password: z.string().min(1),
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional(),
});

export const refreshSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1),
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional(),
});

export const logoutSchema = refreshSchema;
