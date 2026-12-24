"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"

import { useGoogleLogin } from "../client/use-auth"

export function GoogleButton({ verb, href }: { verb: string; href: string }) {
  const router = useRouter()
  const googleLogin = useGoogleLogin()

  return (
    <>
      <Button
        type="button"
        size="lg"
        variant="outline"
        className="h-11"
        disabled={googleLogin.isPending}
        onClick={() => googleLogin.mutate(undefined, { onSuccess: () => router.push(href) })}
      >
        <Image src="/brands/google.svg" alt="" width={18} height={18} unoptimized />
        {verb} with Google
      </Button>
      <div className="flex items-center gap-4 text-xs text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
        or with email
      </div>
    </>
  )
}
