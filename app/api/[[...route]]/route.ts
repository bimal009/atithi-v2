import { Hono } from "hono";
import { handle } from "@hono/vercel";
import type { AuthVariables } from "@/lib/api/middleware";
import { errorHandler, notFoundHandler } from "@/lib/errors";

export type AppEnv = { Variables: AuthVariables };

const app = new Hono<AppEnv>().basePath("/api");

app.onError(errorHandler);
app.notFound(notFoundHandler);

export type AppType = typeof app;

export const GET = handle(app);
export const POST = handle(app);
export const PATCH = handle(app);
export const PUT = handle(app);
export const DELETE = handle(app);
