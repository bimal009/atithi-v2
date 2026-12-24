import { defineMiddleware } from "hono/handler";
import { auth } from "@/auth";

import { forbidden, unauthorized } from "./response";

export type Session = NonNullable<
  Awaited<ReturnType<typeof auth.api.getSession>>
>;

export type AuthVariables = { session: Session };

export const requireAuth = defineMiddleware<{ Variables: AuthVariables }>(
  async (c, next) => {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    if (!session) return unauthorized(c);
    if (session.user.banned) {
      return forbidden(c, "This account has been suspended. Contact support.");
    }
    c.set("session", session);
    await next();
  },
);

export const requireAdmin = defineMiddleware<{ Variables: AuthVariables }>(
  async (c, next) => {
    if (c.get("session").user.role !== "admin") return forbidden(c);
    await next();
  },
);
