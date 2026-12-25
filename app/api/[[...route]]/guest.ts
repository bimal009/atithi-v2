import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";

import { guestFormSchema, noteFormSchema, vipSchema } from "@/features/guests/schema";
import {
  requireAuth,
  requireOrganization,
  type OrganizationVariables,
} from "@/lib/api/middleware";
import { created, notFound, ok } from "@/lib/api/response";
import { db } from "@/lib/db/db";
import { guest, guestNote } from "@/lib/db/schema";

export const guestRoutes = new Hono<{ Variables: OrganizationVariables }>()
  .use(requireAuth, requireOrganization)
  .get(
    "/",
    zValidator("query", z.object({ propertyId: z.string() }), (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { propertyId } = c.req.valid("query");
      const rows = await db.query.guest.findMany({
        where: { propertyId, property: { organizationId: c.get("organization").id } },
        with: { reservations: true },
        orderBy: { createdAt: "desc" },
      });
      return ok(c, rows);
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
    "/",
    zValidator("query", z.object({ propertyId: z.string() }), (result) => {
      if (!result.success) throw result.error;
    }),
    zValidator("json", guestFormSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { propertyId } = c.req.valid("query");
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
