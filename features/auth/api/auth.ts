import { delay } from "@/lib/delay";

import type {
  ForgotPasswordValues,
  LoginValues,
  RegisterValues,
  ResetPasswordValues,
} from "../schema";

export const login = (values: LoginValues) => delay({ email: values.email });
export const register = (values: RegisterValues) =>
  delay({ email: values.email });
export const googleLogin = () => delay({ provider: "google" });
export const forgotPassword = (values: ForgotPasswordValues) =>
  delay({ email: values.email });
export const resetPassword = (values: ResetPasswordValues) =>
  delay({ ok: values.password.length > 0 });
