import type { PaginationMeta } from "@/lib/types/schema";

export const pageMeta = (
  page: number,
  limit: number,
  total: number,
): PaginationMeta => {
  const totalPages = Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
};

export const searchPattern = (search: string) =>
  `%${search.replace(/[\\%_]/g, "\\$&")}%`;
