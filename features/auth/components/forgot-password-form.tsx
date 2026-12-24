"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheckIcon, MailIcon } from "lucide-react";
import { useForm } from "react-hook-form";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/shared/form-fields";

import { useForgotPassword } from "../client/use-auth";
import { forgotPasswordSchema, type ForgotPasswordValues } from "../schema";

export function ForgotPasswordForm() {
  const forgotPassword = useForgotPassword();
  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  if (forgotPassword.data) {
    return (
      <Alert variant="success">
        <CircleCheckIcon />
        <AlertTitle>Check your email</AlertTitle>
        <AlertDescription>
          If {forgotPassword.data.email} has an account, a reset link is on its
          way.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <form
      onSubmit={form.handleSubmit((values) => forgotPassword.mutate(values))}
      noValidate
      className="flex flex-col gap-4"
    >
      <InputField
        control={form.control}
        name="email"
        label="Email address"
        icon={<MailIcon />} hideLabel
        type="email"
        autoComplete="email"
      />
      <Button
        type="submit"
        size="lg"
        className="h-11"
        disabled={forgotPassword.isPending}
      >
        {forgotPassword.isPending ? "Sending" : "Send reset link"}
      </Button>
    </form>
  );
}
