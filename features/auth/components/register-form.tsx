"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { LockIcon, MailIcon, UserIcon } from "lucide-react"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { InputField } from "@/components/shared/form-fields"

import { useRegister } from "../client/use-auth"
import { registerSchema, type RegisterValues } from "../schema"

export function RegisterForm({ next }: { next: string }) {
  const router = useRouter()
  const register = useRegister()
  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  })

  const onSubmit = form.handleSubmit((values) =>
    register.mutate(values, {
      onSuccess: () => router.push(next),
    })
  )

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <InputField control={form.control} name="name" label="Full name" icon={<UserIcon />} autoComplete="name" />
      <InputField control={form.control} name="email" label="Email address" icon={<MailIcon />} type="email" autoComplete="email" />
      <InputField
        control={form.control}
        name="password"
        label="Password"
        description="Use 10 characters or more, with a number."
        icon={<LockIcon />}
        type="password"
        autoComplete="new-password"
      />
      <Button type="submit" size="lg" disabled={register.isPending}>
        {register.isPending ? "Creating account" : "Create account"}
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        By signing up, you agree to our{" "}
        <Link href="/terms" className="underline">
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/privacy-policy" className="underline">
          Privacy Policy
        </Link>
        .
      </p>
    </form>
  )
}
