import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";

import {
  createOrganizationSchema,
  updateOrganizationSchema,
} from "@/features/organization/schema";
import { requireAuth, type AuthVariables } from "@/lib/api/middleware";
import { conflict, created, notFound, ok } from "@/lib/api/response";
import { db } from "@/lib/db/db";
import { organization } from "@/lib/db/schema";

export const organizationRoutes = new Hono<{ Variables: AuthVariables }>()
  .use(requireAuth)
  .get("/", async (c) => {
    const found = await db.query.organization.findFirst({
      where: { ownerId: c.get("session").user.id },
    });
    return ok(c, found ?? null);
  })
  .post(
    "/",
    zValidator("json", createOrganizationSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const ownerId = c.get("session").user.id;
      const existing = await db.query.organization.findFirst({
        where: { ownerId },
      });
      if (existing) return conflict(c, "You already have a business.");

      const [row] = await db
        .insert(organization)
        .values({ ...c.req.valid("json"), ownerId })
        .returning();
      return created(c, row);
    },
  )
  .patch(
    "/",
    zValidator("json", updateOrganizationSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const [row] = await db
        .update(organization)
        .set(c.req.valid("json"))
        .where(eq(organization.ownerId, c.get("session").user.id))
        .returning();
      if (!row) return notFound(c, "You don't have a business yet.");
      return ok(c, row, "Saved.");
    },
  );
