import type { Metadata } from "next"
import { Suspense } from "react"

import { LoginPage } from "@/features/auth/pages/login-page"

export const metadata: Metadata = { title: "Log in" }

export default function Page({ searchParams }: PageProps<"/login">) {
  return (
    <Suspense>
      {searchParams.then(({ invite }) => (
        <LoginPage invite={typeof invite === "string" ? encodeURIComponent(invite) : undefined} />
      ))}
    </Suspense>
  )
}
