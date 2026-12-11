import { z } from 'zod';

const countWords = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

export const loginSchema = z.object({
  username: z.string().min(3).max(50),
  password: z.string().min(6).max(100),
});

export const phoneSchema = z.string().min(8).max(20);

export const createBusSchema = z.object({
  label: z.string().min(1).max(40),
  plate: z.string().min(1).max(30),
  description: z
    .string()
    .max(700)
    .refine((s) => countWords(s) <= 100, 'Max 100 words')
    .optional(),
  driver: z.object({
    name: z.string().min(2).max(60),
    phone: phoneSchema,
    username: z.string().min(3).max(30),
    password: z.string().min(6).max(100),
  }),
});

export const createPassengerSchema = z.object({
  name: z.string().min(1).max(60),
  age: z.number().int().min(1).max(120),
  imageUrl: z.string().url().optional().or(z.literal('')),
  description: z
    .string()
    .max(400)
    .refine((s) => countWords(s) <= 50, 'Max 50 words')
    .optional(),
  parent: z.object({
    name: z.string().min(2).max(60),
    phone: phoneSchema,
    username: z.string().min(3).max(30),
    password: z.string().min(6).max(100),
  }),
});

export type CreateBusInput = z.infer<typeof createBusSchema>;
export type CreatePassengerInput = z.infer<typeof createPassengerSchema>;
