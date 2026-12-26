import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";

import { guestFormSchema, guestSummary, noteFormSchema, vipSchema } from "@/features/guests/schema";
import {
  requireAuth,
  requireOrganization,
  type OrganizationVariables,
} from "@/lib/api/middleware";
import { created, notFound, ok, paginated } from "@/lib/api/response";
import { PageQuerySchema } from "@/lib/types/schema/responses";
import { db } from "@/lib/db/db";
import { guest, guestNote } from "@/lib/db/schema";

export const guestRoutes = new Hono<{ Variables: OrganizationVariables }>()
  .use(requireAuth, requireOrganization)
  .get(
    "/property/:propertyId",
    zValidator(
      "query",
      PageQuerySchema.extend({
        q: z.string().trim().default(""),
        group: z.string().default("All"),
      }),
      (result) => {
        if (!result.success) throw result.error;
      },
    ),
    async (c) => {
      const { page, limit, q, group } = c.req.valid("query");
      const propertyId = c.req.param("propertyId");
      const where = { propertyId, property: { organizationId: c.get("organization").id } };
      // The group depends on the guest's stays, so it is matched here, then one page is loaded.
      const all = await db.query.guest.findMany({
        where,
        columns: { id: true, name: true, phone: true, vip: true },
        with: { reservations: { columns: { status: true, checkIn: true, checkOut: true, paid: true } } },
        orderBy: { createdAt: "desc", id: "asc" },
      });
      const matches = all.filter(
        (item) =>
          `${item.name} ${item.phone}`.toLowerCase().includes(q.toLowerCase()) &&
          (group === "All" || guestSummary(item).group === group),
      );
      const ids = matches.slice((page - 1) * limit, page * limit).map((item) => item.id);
      const rows = await db.query.guest.findMany({
        where: { AND: [where, { id: { in: ids } }] },
        with: { reservations: true },
        orderBy: { createdAt: "desc", id: "asc" },
      });
      return paginated(c, rows, { page, limit }, matches.length);
    },
  )
  .get("/:guestId", async (c) => {
    const found = await db.query.guest.findFirst({
      where: {
        id: c.req.param("guestId"),
        property: { organizationId: c.get("organization").id },
      },
      with: {
        reservations: { with: { roomType: true, room: true }, orderBy: { checkIn: "desc" } },
        notes: { orderBy: { createdAt: "desc" } },
      },
    });
    if (!found) return notFound(c, "Guest not found.");
    return ok(c, found);
  })
  .post(
    "/property/:propertyId",
    zValidator("json", guestFormSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const propertyId = c.req.param("propertyId");
      const values = c.req.valid("json");
      const found = await db.query.property.findFirst({
        where: { id: propertyId, organizationId: c.get("organization").id },
      });
      if (!found) return notFound(c, "Property not found.");

      const [row] = await db
        .insert(guest)
        .values({ ...values, phone: values.phone.replace(/[\s-]/g, ""), propertyId })
        .returning();
      return created(c, row);
    },
  )
  .patch(
    "/:guestId",
    zValidator("json", vipSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const found = await db.query.guest.findFirst({
        where: {
          id: c.req.param("guestId"),
          property: { organizationId: c.get("organization").id },
        },
      });
      if (!found) return notFound(c, "Guest not found.");

      const [row] = await db
        .update(guest)
        .set(c.req.valid("json"))
        .where(eq(guest.id, found.id))
        .returning();
      return ok(c, row, "Saved.");
    },
  )
  .post(
    "/:guestId/note",
    zValidator("json", noteFormSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const found = await db.query.guest.findFirst({
        where: {
          id: c.req.param("guestId"),
          property: { organizationId: c.get("organization").id },
        },
      });
      if (!found) return notFound(c, "Guest not found.");

      const [row] = await db
        .insert(guestNote)
        .values({
          guestId: found.id,
          author: c.get("session").user.name,
          text: c.req.valid("json").text,
        })
        .returning();
      return created(c, row);
    },
  );
