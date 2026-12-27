type PgError = { code?: string; column?: string; detail?: string };

export type DbError = {
  status: 400 | 409 | 500;
  error: string;
  message: string;
  field?: string;
};

const DUPLICATE_MESSAGES: Record<string, string> = {
  panNumber: "A business with this PAN is already registered.",
  email: "That email is already registered.",
  fileId: "That file is already filed as a document.",
};

const INTERNAL_FIELDS = new Set(["ownerId", "userId", "id", "fileId"]);

export function parseDbError(error: unknown): DbError {
  const e = error as (PgError & { cause?: PgError }) | null | undefined;
  const pg: PgError = e?.cause ?? e ?? {};
  // A composite key lists every column, and the last one is what the user typed.
  const column =
    pg.column ?? pg.detail?.match(/\(([^)]+)\)=/)?.[1].split(", ").pop();
  const name = column?.replace(/_/g, " ");
  const field = column?.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());

  switch (pg.code) {
    case "23505":
      return {
        status: 409,
        error: "duplicate",
        message:
          (field && DUPLICATE_MESSAGES[field]) ||
          (name ? `That ${name} is already in use.` : "That already exists."),
        field: field && INTERNAL_FIELDS.has(field) ? undefined : field,
      };
    case "23503":
      return {
        status: 409,
        error: "foreign_key",
        message: "A related record is missing or still in use.",
      };
    case "23502":
      return {
        status: 400,
        error: "required",
        message: `${name ? name[0].toUpperCase() + name.slice(1) : "A field"} is required.`,
        field,
      };
    default:
      console.error("Unexpected error", error);
      return {
        status: 500,
        error: "server_error",
        message: "Something went wrong. Try again.",
      };
  }
}
