import { z } from "zod";

export const registerSchema = z
  .object({
    name: z.string().trim().min(2).max(150),

    email: z
      .string()
      .trim()
      .email()
      .max(255)
      .transform((email) => email.toLowerCase()),

    businessName: z.string().trim().min(2).max(150),

    password: z
      .string()
      .min(8, "Password must contain at least 8 characters")
      .refine((password) => Buffer.byteLength(password, "utf8") <= 72, "Password is too long"),

    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .max(255)
    .transform((email) => email.toLowerCase()),
});

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must contain at least 8 characters")
      .refine((password) => Buffer.byteLength(password, "utf8") <= 72, "Password is too long"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
