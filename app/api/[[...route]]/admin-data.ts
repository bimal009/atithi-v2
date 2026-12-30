import { zValidator } from "@hono/zod-validator";
import { and, desc, eq, getColumns, getTableName, is, sql, Table } from "drizzle-orm";
import { getTableConfig, type PgTable } from "drizzle-orm/pg-core";
import { Hono } from "hono";

import { dataListSchema, dataRowSchema } from "@/features/admin/schema";
import { requireAdmin, requireAuth, type AuthVariables } from "@/lib/api/middleware";
import { conflict, created, notFound, ok, paginated } from "@/lib/api/response";
import { db } from "@/lib/db/db";
import * as schema from "@/lib/db/schema";

// Logins are left out: these hold passwords and sign-in tokens.
const PRIVATE_TABLES = ["account", "session", "verification"];
// Never sent to the browser and never written from it.
const HIDDEN_COLUMNS = ["accessToken", "refreshToken", "inviteToken", "embedding"];

const tables = new Map(
  Object.values(schema as Record<string, unknown>)
    .filter((value): value is PgTable => is(value, Table))
    .map((table) => [getTableName(table), table] as const)
    .filter(([name]) => !PRIVATE_TABLES.includes(name))
    .sort(([a], [b]) => a.localeCompare(b)),
);

function describe(table: PgTable) {
  const config = getTableConfig(table);
  const joint = config.primaryKeys.flatMap((key) => key.columns.map((column) => column.name));
  return Object.entries(getColumns(table))
    .filter(([key]) => !HIDDEN_COLUMNS.includes(key))
    .map(([key, column]) => {
      const list = !!(column as { dimensions?: number }).dimensions;
      const type = list || column.dataType.includes("json")
        ? "json"
        : column.dataType === "object date"
          ? "time"
          : column.dataType.startsWith("number")
            ? "number"
            : column.dataType === "boolean"
              ? "boolean"
              : "text";
      return {
        key,
        column,
        type,
        key_part: column.primary || joint.includes(column.name),
        options: type === "boolean" ? ["true", "false"] : type === "text" ? (column.enumValues ?? null) : null,
        required: column.notNull && !column.hasDefault && key !== "id",
      };
    });
}

// Text from the form becomes the column's own type. Empty means "no value".
function read(table: PgTable, values: Record<string, string>) {
  const columns = describe(table);
  return Object.fromEntries(
    Object.entries(values).flatMap(([key, value]) => {
      const found = columns.find((item) => item.key === key);
      if (!found) return [];
      if (value === "") return [[key, null]];
      if (found.type === "json") return [[key, JSON.parse(value)]];
      if (found.type === "time") return [[key, new Date(value)]];
      if (found.type === "number") return [[key, Number(value)]];
      if (found.type === "boolean") return [[key, value === "true"]];
      return [[key, value]];
    }),
  );
}

// The row with this primary key, or nothing when a part of the key is missing.
function match(table: PgTable, key: Record<string, string>) {
  const parts = describe(table).filter((item) => item.key_part);
  if (parts.some((item) => !key[item.key])) return null;
  return and(...parts.map((item) => eq(item.column, key[item.key])));
}

// The database says what is wrong, such as a missing row it points to.
function reason(error: unknown) {
  const cause = (error as { cause?: { detail?: string; message?: string } }).cause;
  return cause?.detail || cause?.message || (error as Error).message;
}

export const adminDataRoutes = new Hono<{ Variables: AuthVariables }>()
  .use(requireAuth, requireAdmin)
  .get("/", (c) =>
    ok(
      c,
      [...tables].map(([name, table]) => ({
        name,
        columns: describe(table).map(({ key, type, key_part, options, required }) => ({
          key,
          type,
          primary: key_part,
          options,
          required,
        })),
      })),
    ),
  )
  .get(
    "/:table",
    zValidator("query", dataListSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const table = tables.get(c.req.param("table"));
      if (!table) return notFound(c, "Table not found.");
      const { page, limit, q } = c.req.valid("query");
      const columns = describe(table);
      const where = q ? sql`${table}::text ilike ${`%${q}%`}` : undefined;
      const newest = columns.find((item) => item.key === "createdAt" || item.key === "updatedAt");
      const [rows, total] = await Promise.all([
        db
          .select(Object.fromEntries(columns.map((item) => [item.key, item.column])))
          .from(table)
          .where(where)
          .orderBy(newest ? desc(newest.column) : columns[0].column)
          .limit(limit)
          .offset((page - 1) * limit),
        db.$count(table, where),
      ]);
      // Everything goes out as the text the form edits.
      const text = rows.map((row) =>
        Object.fromEntries(
          Object.entries(row).map(([key, value]) => [
            key,
            value === null
              ? ""
              : value instanceof Date
                ? value.toISOString()
                : typeof value === "object"
                  ? JSON.stringify(value)
                  : String(value),
          ]),
        ),
      );
      return paginated(c, text, { page, limit }, total);
    },
  )
  .post(
    "/:table",
    zValidator("json", dataRowSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const table = tables.get(c.req.param("table"));
      if (!table) return notFound(c, "Table not found.");
      // Empty fields are left out, so the database fills its defaults.
      const filled = Object.fromEntries(Object.entries(c.req.valid("json").values).filter(([, value]) => value !== ""));
      const id = describe(table).find((item) => item.key === "id");
      try {
        if (id && !id.column.hasDefault) filled.id ||= crypto.randomUUID();
        await db.insert(table).values(read(table, filled));
      } catch (error) {
        return conflict(c, reason(error));
      }
      return created(c, null);
    },
  )
  .patch(
    "/:table",
    zValidator("json", dataRowSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const name = c.req.param("table");
      const table = tables.get(name);
      if (!table) return notFound(c, "Table not found.");
      const { key, values } = c.req.valid("json");
      const where = match(table, key);
      if (!where) return notFound(c, "Row not found.");
      if (name === "user" && key.id === c.get("session").user.id && values.role !== undefined) {
        return conflict(c, "You cannot change your own role.");
      }
      try {
        const changes = read(table, values);
        if (Object.keys(changes).length) await db.update(table).set(changes).where(where);
      } catch (error) {
        return conflict(c, reason(error));
      }
      return ok(c, null, "Saved.");
    },
  )
  .delete(
    "/:table",
    zValidator("json", dataRowSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const name = c.req.param("table");
      const table = tables.get(name);
      if (!table) return notFound(c, "Table not found.");
      const { key } = c.req.valid("json");
      const where = match(table, key);
      if (!where) return notFound(c, "Row not found.");
      if (name === "user" && key.id === c.get("session").user.id) return conflict(c, "You cannot delete yourself.");
      try {
        await db.delete(table).where(where);
      } catch (error) {
        return conflict(c, reason(error));
      }
      return ok(c, null, "Deleted.");
    },
  );
