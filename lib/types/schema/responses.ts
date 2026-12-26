import { z } from "zod";

export const BaseResponseSchema = z.object({
  success: z.boolean(),
  status: z.number().int().min(100).max(599),
  message: z.string(),
  error: z.string().nullable().optional(),
});

export type BaseResponse = z.infer<typeof BaseResponseSchema>;

export type SuccessResponse<T> = Omit<BaseResponse, "success" | "error"> & {
  success: true;
  data: T;
};

export type ErrorResponse = Omit<BaseResponse, "success" | "error"> & {
  success: false;
  error: string;
  fieldErrors?: Record<string, string>;
};

export type ApiResponse<T> = SuccessResponse<T> | ErrorResponse;

export const DEFAULT_PAGE_SIZE = 10;

export const PaginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(DEFAULT_PAGE_SIZE),
  search: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((value) => value || undefined),
});

export type Pagination = z.infer<typeof PaginationSchema>;

export const PaginationMetaSchema = z.object({
  page: z.number().int().min(1),
  limit: z.number().int().min(1),
  total: z.number().int().min(0),
  totalPages: z.number().int().min(0),
  hasNext: z.boolean(),
  hasPrev: z.boolean(),
});

export type PaginationMeta = z.infer<typeof PaginationMetaSchema>;

// What a list route reads from the query string.
export const PageQuerySchema = PaginationSchema.pick({ page: true, limit: true });

// `stats` carries the counts a screen shows beside its tabs or filters.
export type PaginatedResponse<T> = SuccessResponse<T[]> & { meta: PaginationMeta; stats?: Stat[] };

export const StatSchema = z.object({
  key: z.string(),
  value: z.number().int().min(0),
});

export type Stat = z.infer<typeof StatSchema>;
