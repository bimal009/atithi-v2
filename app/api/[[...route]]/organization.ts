import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";

import {
  createOrganizationSchema,
  updateOrganizationSchema,
} from "@/features/organization/schema";
import {
  requireAuth,
  requireOrganization,
  type AuthVariables,
} from "@/lib/api/middleware";
import { conflict, created, ok } from "@/lib/api/response";
import { db } from "@/lib/db/db";
import { member, organization } from "@/lib/db/schema";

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
      const { id: ownerId, name, email } = c.get("session").user;
      const existing = await db.query.organization.findFirst({
        where: { ownerId },
      });
      if (existing) return conflict(c, "You already have a business.");

      const values = c.req.valid("json");
      const row = await db.transaction(async (tx) => {
        const [inserted] = await tx
          .insert(organization)
          .values({ ...values, ownerId })
          .returning();
        await tx.insert(member).values({
          organizationId: inserted.id,
          userId: ownerId,
          name,
          email: email.toLowerCase(),
          role: "Owner",
          status: "Active",
        });
        return inserted;
      });
      return created(c, row);
    },
  )
  .patch(
    "/",
    requireOrganization,
    zValidator("json", updateOrganizationSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const [row] = await db
        .update(organization)
        .set(c.req.valid("json"))
        .where(eq(organization.id, c.get("organization").id))
        .returning();
      return ok(c, row, "Saved.");
    },
  );
