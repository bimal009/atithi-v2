import { Hono } from "hono";

import { auth } from "@/auth";

export const authRoutes = new Hono().on(["POST", "GET"], "/auth/*", (c) =>
  auth.handler(c.req.raw),
);
