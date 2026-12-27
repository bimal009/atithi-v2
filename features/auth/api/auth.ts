import { authClient } from "@/lib/auth";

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
    // An invited person joins a team, so they do not set up a hotel.
    newUserCallbackURL: callbackURL.startsWith("/invite/") ? callbackURL : "/onboarding",
    errorCallbackURL: "/login",
  });
  if (error) throw new Error(error.message || "Google login is not set up yet");
}

export async function logout() {
  const { error } = await authClient.signOut();
  if (error)
    throw new Error(error.message || "Something went wrong. Try again.");
}

// Sending needs `sendResetPassword` in auth.ts. Until then Better Auth returns its own error.
export async function forgotPassword({ email }: ForgotPasswordValues) {
  const { error } = await authClient.requestPasswordReset({
    email,
    redirectTo: "/reset-password",
  });
  if (error)
    throw new Error(error.message || "Something went wrong. Try again.");
  return { email };
}

export async function resetPassword({ password }: ResetPasswordValues) {
  const { error } = await authClient.resetPassword({
    newPassword: password,
    token: new URLSearchParams(window.location.search).get("token") ?? "",
  });
  if (error)
    throw new Error(error.message || "Something went wrong. Try again.");
  return true;
}

export async function changePassword({ current, next }: ChangePasswordValues) {
  const { error } = await authClient.changePassword({
    currentPassword: current,
    newPassword: next,
    revokeOtherSessions: true,
  });
  if (error)
    throw new Error(error.message || "Something went wrong. Try again.");
}
