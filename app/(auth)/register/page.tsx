import type { Metadata } from "next"
import { Suspense } from "react"

import { RegisterPage } from "@/features/auth/pages/register-page"

export const metadata: Metadata = { title: "Create account" }

export default function Page({ searchParams }: PageProps<"/register">) {
  return (
    <Suspense>
      {searchParams.then(({ invite }) => (
        <RegisterPage invite={typeof invite === "string" ? encodeURIComponent(invite) : undefined} />
      ))}
    </Suspense>
  )
}
