import { z } from "zod"

const password = z
  .string()
  .min(10, "Use 10 characters or more")
  .regex(/\d/, "Add at least one number")

export const loginSchema = z.object({
  email: z.email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
  remember: z.boolean(),
})

export const registerSchema = z.object({
  name: z.string().min(2, "Enter your full name"),
  email: z.email("Enter a valid email"),
  password,
})

export const claimInviteSchema = z.object({ password })

export const forgotPasswordSchema = z.object({
  email: z.email("Enter a valid email"),
})

export const resetPasswordSchema = z
  .object({ password, repeat: z.string() })
  .refine((values) => values.password === values.repeat, {
    path: ["repeat"],
    error: "Both passwords must match",
  })

export const changePasswordSchema = z.object({
  current: z.string().min(1, "Enter your current password"),
  next: password,
})

export type LoginValues = z.infer<typeof loginSchema>
export type ClaimInviteValues = z.infer<typeof claimInviteSchema>
export type RegisterValues = z.infer<typeof registerSchema>
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>
