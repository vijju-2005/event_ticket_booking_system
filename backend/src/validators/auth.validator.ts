import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2),
  email: z.email(),
  password: z.string().min(8),
  confirmPassword: z.string().min(8)
}).refine((value) => value.password === value.confirmPassword, {
  path: ["confirmPassword"],
  message: "Passwords do not match"
});

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1)
});
