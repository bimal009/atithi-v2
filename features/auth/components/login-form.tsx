"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { LockIcon, MailIcon } from "lucide-react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { CheckboxField, InputField } from "@/components/shared/form-fields";

import { useLogin } from "../client/use-auth";
import { loginSchema, type LoginValues } from "../schema";

export function LoginForm() {
  const router = useRouter();
  const login = useLogin();
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: true },
  });

  const onSubmit = form.handleSubmit((values) =>
    login.mutate(values, {
      onSuccess: () => router.push("/overview"),
      onError: (error) => toast.add({ title: error.message, type: "error" }),
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <InputField
        control={form.control}
        name="email"
        label="Email address"
        icon={<MailIcon />} hideLabel
        type="email"
        autoComplete="email"
      />
      <InputField
        control={form.control}
        name="password"
        label="Password"
        icon={<LockIcon />} hideLabel
        type="password"
        autoComplete="current-password"
      />
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <CheckboxField
          control={form.control}
          name="remember"
          label="Keep me logged in"
        />
        <Link
          href="/forgot-password"
          className="shrink-0 text-sm font-medium text-primary hover:underline"
        >
          Forgot password
        </Link>
      </div>
      <Button
        type="submit"
        size="lg"
        className="h-11"
        disabled={login.isPending}
      >
        {login.isPending ? "Logging in" : "Log in"}
      </Button>
    </form>
  );
}
