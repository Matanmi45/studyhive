import { z } from "zod";

export const registerSchema = z.object({
  username: z.string().min(3),
  email: z.email(),
  password: z.string().min(6)
 
});

export const loginSchema = z.object({
  email: z.email().optional(),
  username: z.string().optional(),
  password: z.string().min(6),
  isPasswordless: z.boolean().optional(),
  // twoFactorCode: z.string().optional(),
});

export const verrificationSchema = z.object({
  verificationOTP: z.string().min(6),
});

export const forgetPasswordSchema = z.object({
  email: z.email(),
});

export const resetPasswordSchema = z.object({
  // email: z.email(),
  resetOtp: z.string(),
  newPassword: z.string().min(6),
});

export type registerType = z.infer<typeof registerSchema>;
export type loginType = z.infer<typeof loginSchema>
export type otpType = z.infer<typeof verrificationSchema>
export type forgetPasswordType = z.infer<typeof forgetPasswordSchema>
export type resetPasswordType = z.infer<typeof resetPasswordSchema>