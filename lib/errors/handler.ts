import type { ErrorHandler, NotFoundHandler } from "hono";
import { HTTPException } from "hono/http-exception";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { z } from "zod";
import type { ErrorResponse } from "@/lib/types/schema/responses";
import { captureError } from "@/lib/posthog";
import { parseDbError } from "./db-errors";
import { parseZodError } from "./zod-errors";

const CODES: Record<number, string> = {
  400: "invalid",
  401: "unauthorized",
  403: "forbidden",
  404: "not_found",
  409: "conflict",
};

export const errorHandler: ErrorHandler = (err, c) => {
  let body: ErrorResponse;

  if (err instanceof z.ZodError) {
    const e = parseZodError(err);
    body = {
      success: false,
      status: e.status,
      message: e.message,
      error: e.error,
      fieldErrors: e.fields,
    };
  } else if (err instanceof HTTPException) {
    body = {
      success: false,
      status: err.status,
      message: err.message,
      error: CODES[err.status] ?? "error",
    };
  } else {
    const e = parseDbError(err);
    if (e.status === 500) captureError(err, { path: c.req.path });
    body = {
      success: false,
      status: e.status,
      message: e.message,
      error: e.error,
      fieldErrors: e.field ? { [e.field]: e.message } : undefined,
    };
  }

  return c.json(body, body.status as ContentfulStatusCode);
};

export const notFoundHandler: NotFoundHandler = (c) =>
  c.json<ErrorResponse>(
    { success: false, status: 404, message: "Not found.", error: "not_found" },
    404,
  );
