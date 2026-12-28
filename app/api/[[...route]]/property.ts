import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";

import {
  createPropertySchema,
  updatePropertySchema,
} from "@/features/properties/schema";
import {
  requireAuth,
  requireAccess,
  requireOrganization,
  requirePlan,
  requireRole,
  type AccessVariables,
} from "@/lib/api/middleware";
import { removeUnusedImage } from "@/lib/api/image";
import { created, notFound, ok, paginated, planLimit } from "@/lib/api/response";
import { PageQuerySchema } from "@/lib/types/schema/responses";
import { db } from "@/lib/db/db";
import { property } from "@/lib/db/schema";

type Where = NonNullable<NonNullable<Parameters<typeof db.query.property.findMany>[0]>["where"]>;

type Row = typeof property.$inferSelect;
type Province = Row["province"];
type PropertyType = Row["type"];
type PropertyStatus = Row["status"];

export const propertyRoutes = new Hono<{ Variables: AccessVariables }>()
  .use(requireAuth, requireOrganization, requirePlan)
  .get(
    "/",
    requireAccess("overview"),
    zValidator(
      "query",
      PageQuerySchema.extend({
        q: z.string().trim().default(""),
        province: z.string().default("All"),
        type: z.string().default("All"),
        status: z.string().default("All"),
      }),
      (result) => {
        if (!result.success) throw result.error;
      },
    ),
    async (c) => {
      const { page, limit, q, province, type, status } = c.req.valid("query");
      const where: Where = { AND: [c.get("access")] };
      if (q) where.name = { ilike: `%${q}%` };
      if (province !== "All") where.province = province as Province;
      if (type !== "All") where.type = type as PropertyType;
      if (status !== "All") where.status = status as PropertyStatus;
      const rows = await db.query.property.findMany({
        where,
        with: { cover: true },
        orderBy: { createdAt: "asc", id: "asc" },
        limit,
        offset: (page - 1) * limit,
      });
      const matches = await db.query.property.findMany({ where, columns: { id: true } });
      return paginated(c, rows, { page, limit }, matches.length);
    },
  )
  .get("/:propertyId", requireAccess("overview"), async (c) => {
    const found = await db.query.property.findFirst({
      where: { AND: [{ id: c.req.param("propertyId") }, c.get("access")] },
      with: { cover: true },
    });
    if (!found) return notFound(c, "Property not found.");
    return ok(c, found);
  })
  .post(
    "/",
    requireRole("Owner", "Admin"),
    zValidator("json", createPropertySchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { properties } = c.get("plan")!.limits;
      const total = await db.$count(
        property,
        eq(property.organizationId, c.get("organization").id),
      );
      if (total >= properties) return planLimit(c, properties, "properties");

      const { coverFileId } = c.req.valid("json");
      if (coverFileId) {
        const owned = await db.query.file.findFirst({
          where: {
            id: coverFileId,
            organizationId: c.get("organization").id,
          },
        });
        if (!owned) return notFound(c, "File not found.");
      }

      // Names in other scripts leave nothing, so those start from "hotel".
      const base =
        c.req
          .valid("json")
          .name.toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "") || "hotel";
      const taken = await db.query.property.findFirst({
        where: { slug: base },
        columns: { id: true },
      });
      const slug = taken ? `${base}-${crypto.randomUUID().slice(0, 6)}` : base;

      const [row] = await db
        .insert(property)
        .values({
          ...c.req.valid("json"),
          slug,
          organizationId: c.get("organization").id,
        })
        .returning();
      return created(c, row);
    },
  )
  .patch(
    "/:propertyId",
    requireAccess("settings"),
    zValidator("json", updatePropertySchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { coverFileId } = c.req.valid("json");
      if (coverFileId) {
        const owned = await db.query.file.findFirst({
          where: {
            id: coverFileId,
            organizationId: c.get("organization").id,
          },
        });
        if (!owned) return notFound(c, "File not found.");
      }

      const before = await db.query.property.findFirst({
        where: { AND: [{ id: c.req.param("propertyId") }, c.get("access")] },
        with: { cover: true },
      });
      if (!before) return notFound(c, "Property not found.");

      const [row] = await db
        .update(property)
        .set(c.req.valid("json"))
        .where(eq(property.id, before.id))
        .returning();

      if (before.cover && row.coverFileId !== before.cover.id) {
        await removeUnusedImage(before.cover);
      }
      return ok(c, row, "Saved.");
    },
  )
  .delete("/:propertyId", requireRole("Owner", "Admin"), async (c) => {
    const found = await db.query.property.findFirst({
      where: {
        id: c.req.param("propertyId"),
        organizationId: c.get("organization").id,
      },
      with: { cover: true, roomTypes: { with: { images: { with: { file: true } } } } },
    });
    if (!found) return notFound(c, "Property not found.");

    await db.delete(property).where(eq(property.id, found.id));
    if (found.cover) await removeUnusedImage(found.cover);
    for (const { images } of found.roomTypes) {
      for (const image of images) await removeUnusedImage(image.file);
    }
    return ok(c, found.id, "Deleted.");
  });
