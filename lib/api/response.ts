import type { Context } from "hono";
import type {
  ErrorResponse,
  PaginatedResponse,
  Pagination,
  Stat,
  SuccessResponse,
} from "@/lib/types/schema/responses";

export const ok = <T>(c: Context, data: T, message = "OK") =>
  c.json<SuccessResponse<T>, 200>(
    { success: true, status: 200, message, data },
    200,
  );

export const created = <T>(c: Context, data: T, message = "Created.") =>
  c.json<SuccessResponse<T>, 201>(
    { success: true, status: 201, message, data },
    201,
  );

export const paginated = <T>(
  c: Context,
  data: T[],
  { page, limit }: Pick<Pagination, "page" | "limit">,
  total: number,
  stats?: Stat[],
) => {
  const totalPages = Math.ceil(total / limit);
  const meta = { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 };
  return c.json<PaginatedResponse<T>, 200>(
    { success: true, status: 200, message: "OK", data, meta, stats },
    200,
  );
};

export const fail = <S extends 400 | 401 | 402 | 403 | 404 | 409 | 500>(
  c: Context,
  status: S,
  error: string,
  message: string,
  fieldErrors?: Record<string, string>,
) =>
  c.json<ErrorResponse, S>(
    { success: false, status, message, error, fieldErrors },
    status,
  );

export const notFound = (c: Context, message = "Not found.") =>
  fail(c, 404, "not_found", message);

export const unauthorized = (c: Context, message = "Sign in first.") =>
  fail(c, 401, "unauthorized", message);

export const subscriptionRequired = (c: Context) =>
  fail(c, 402, "subscription_required", "Your plan has ended.");

export const noBusiness = (c: Context) =>
  fail(c, 400, "no_business", "Choose a business first.");

export const noFirm = (c: Context) =>
  fail(c, 400, "no_firm", "Choose a firm first.");

export const forbidden = (c: Context, message = "You can't do that.") =>
  fail(c, 403, "forbidden", message);

export const conflict = (c: Context, message: string, error = "conflict") =>
  fail(c, 409, error, message);

export const planLimit = (c: Context, limit: number, what: string) =>
  conflict(
    c,
    `Your plan allows ${limit} ${what}. Upgrade it in Billing to add more.`,
    "plan_limit",
  );
