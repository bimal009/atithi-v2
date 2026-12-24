import { authClient } from "@/lib/auth";
import { delay } from "@/lib/delay";

import type {
  ChangePasswordValues,
  ForgotPasswordValues,
  LoginValues,
  RegisterValues,
  ResetPasswordValues,
} from "../schema";

export async function login({ email, password, remember }: LoginValues) {
  const { error } = await authClient.signIn.email({
    email,
    password,
    rememberMe: remember,
  });
  if (error)
    throw new Error(error.message || "Something went wrong. Try again.");
}

export async function register(values: RegisterValues) {
  const { error } = await authClient.signUp.email(values);
  if (error)
    throw new Error(error.message || "Something went wrong. Try again.");
}

export async function googleLogin(callbackURL: string) {
  const { error } = await authClient.signIn.social({
    provider: "google",
    callbackURL,
    newUserCallbackURL: "/onboarding",
    errorCallbackURL: "/login",
  });
  if (error) throw new Error(error.message || "Google login is not set up yet");
}

export async function logout() {
  const { error } = await authClient.signOut();
  if (error)
    throw new Error(error.message || "Something went wrong. Try again.");
}

export const forgotPassword = (values: ForgotPasswordValues) =>
  delay({ email: values.email });
export const resetPassword = (values: ResetPasswordValues) =>
  delay({ ok: values.password.length > 0 });

export async function changePassword({ current, next }: ChangePasswordValues) {
  const { error } = await authClient.changePassword({
    currentPassword: current,
    newPassword: next,
    revokeOtherSessions: true,
  });
  if (error)
    throw new Error(error.message || "Something went wrong. Try again.");
}
