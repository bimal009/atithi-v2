import { inferAdditionalFields } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"

import type { auth } from "@/auth"

import { AUTH_BASE_PATH } from "./constants"

export const authClient = createAuthClient({
  basePath: AUTH_BASE_PATH,
  plugins: [inferAdditionalFields<typeof auth>()],
})
