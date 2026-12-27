import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";

import { updateWebsiteSchema } from "@/features/website/schema";
import {
  requireAccess,
  requireAuth,
  requireOrganization,
  requirePlan,
  requireProperty,
  type PropertyVariables,
} from "@/lib/api/middleware";
import { ok } from "@/lib/api/response";
import { db } from "@/lib/db/db";
import { website } from "@/lib/db/schema";

export const websiteRoutes = new Hono<{ Variables: PropertyVariables }>()
  .use(requireAuth, requireOrganization, requirePlan, requireAccess("website"))
  .get("/property/:propertyId", requireProperty, async (c) => {
    const found = c.get("property");
    const saved = await db.query.website.findFirst({ where: { propertyId: found.id } });
    const publishedAt = saved?.publishedAt ?? null;

    // Until the first save, the page is written from the property's own details.
    return ok(c, {
      template: saved?.template ?? ("haven" as const),
      content: saved?.content ?? {
        theme: "forest" as const,
        menu: { items: [{ label: "Rooms" }, { label: "Contact" }], button: "Book now" },
        hero: { heading: found.name.slice(0, 60), text: (found.description ?? "").slice(0, 200) },
        rooms: { visible: true, heading: "Rooms", showPrice: true },
        about: { visible: true, heading: `About ${found.name}`, text: found.description ?? "" },
      },
      bookingEngine: saved?.bookingEngine ?? {
        arrivalTime: true,
        idNumber: false,
        prices: "Total with tax" as const,
        secondCurrency: "None" as const,
        discount: 0,
      },
      seo: saved?.seo ?? {
        title: `${found.name}, ${found.province}`.slice(0, 60),
        description: (found.description ?? `${found.name}, ${found.address}. Book direct.`).slice(0, 155),
        indexed: true,
        hotelData: true,
      },
      publishedAt,
      unpublished: !publishedAt || saved!.updatedAt > publishedAt,
    });
  })
  .patch(
    "/property/:propertyId",
    zValidator("json", updateWebsiteSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    requireProperty,
    async (c) => {
      const { publish, ...values } = c.req.valid("json");
      const propertyId = c.get("property").id;
      const now = new Date();
      const changes = { ...values, updatedAt: now, ...(publish && { publishedAt: now }) };

      await db
        .insert(website)
        .values({ propertyId, ...changes })
        .onConflictDoUpdate({ target: website.propertyId, set: changes });
      return ok(c, propertyId, publish ? "Published." : "Saved.");
    },
  );
