import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";

import {
  defaultWebsiteContent,
  updateWebsiteSchema,
  type WebsiteFormValues,
} from "@/features/website/schema";
import { removeUnusedImage } from "@/lib/api/image";
import {
  requireAccess,
  requireAuth,
  requireOrganization,
  requirePlan,
  requireProperty,
  type PropertyVariables,
} from "@/lib/api/middleware";
import { conflict, notFound, ok } from "@/lib/api/response";
import { db } from "@/lib/db/db";
import { property, website, websiteContent } from "@/lib/db/schema";

const imageIdsOf = (content: Pick<WebsiteFormValues, "brand" | "hero" | "about" | "gallery">) => [
  ...new Set(
    [content.brand.logoId, content.hero.imageId, content.about.imageId, ...content.gallery.sections.flatMap((section) => section.imageIds)].filter(
      (id): id is string => !!id,
    ),
  ),
];

export const websiteRoutes = new Hono<{ Variables: PropertyVariables }>()
  .use(requireAuth, requireOrganization, requirePlan, requireAccess("website"))
  .get("/property/:propertyId", requireProperty, async (c) => {
    const found = c.get("property");
    const saved = await db.query.website.findFirst({
      where: { propertyId: found.id },
    });
    const content = await db.query.websiteContent.findFirst({
      where: { propertyId: found.id },
      columns: { propertyId: false, createdAt: false, updatedAt: false },
    });
    const images = content
      ? await db.query.file.findMany({
          where: { id: { in: imageIdsOf(content) }, organizationId: c.get("organization").id },
          columns: { id: true, url: true },
        })
      : [];
    const publishedAt = saved?.publishedAt ?? null;

    return ok(c, {
      template: saved?.template ?? ("haven" as const),
      content: content ?? defaultWebsiteContent(found),
      bookingEngine: saved?.bookingEngine ?? {
        arrivalTime: true,
        idNumber: false,
        prices: "Total with tax" as const,
        secondCurrency: "None" as const,
        discount: 0,
      },
      seo: saved?.seo ?? {
        title: `${found.name}, ${found.province}`.slice(0, 60),
        description: (
          found.description ?? `${found.name}, ${found.address}. Book direct.`
        ).slice(0, 155),
        indexed: true,
        hotelData: true,
      },
      images,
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
      const { publish, content, customDomain, ...values } = c.req.valid("json");
      if (customDomain !== undefined) {
        const { id, slug } = c.get("property");
        const taken = customDomain && (await db.query.property.findFirst({ where: { customDomain }, columns: { slug: true } }));
        if (taken && taken.slug !== slug) return conflict(c, "Another property already uses this domain.");
        await db.update(property).set({ customDomain: customDomain || null }).where(eq(property.id, id));
        return ok(c, id, "Saved.");
      }
      const propertyId = c.get("property").id;
      const now = new Date();
      const changes = {
        ...values,
        updatedAt: now,
        ...(publish && { publishedAt: now }),
      };

      let dropped: string[] = [];
      if (content) {
        const ids = imageIdsOf(content);
        const organizationId = c.get("organization").id;
        const found = await db.query.file.findMany({
          where: { id: { in: ids }, organizationId },
          columns: { id: true },
        });
        if (found.length !== ids.length) return notFound(c, "Photo not found.");
        const before = await db.query.websiteContent.findFirst({ where: { propertyId } });
        if (before) dropped = imageIdsOf(before).filter((id) => !ids.includes(id));
      }

      await db.transaction(async (tx) => {
        // Also moves website.updatedAt, which is how unpublished changes are seen.
        await tx
          .insert(website)
          .values({ propertyId, ...changes })
          .onConflictDoUpdate({ target: website.propertyId, set: changes });
        if (content) {
          await tx
            .insert(websiteContent)
            .values({ propertyId, ...content })
            .onConflictDoUpdate({
              target: websiteContent.propertyId,
              set: { ...content, updatedAt: now },
            });
        }
      });
      if (dropped.length) {
        const files = await db.query.file.findMany({
          where: { id: { in: dropped }, organizationId: c.get("organization").id },
        });
        for (const image of files) await removeUnusedImage(image);
      }
      return ok(c, propertyId, publish ? "Published." : "Saved.");
    },
  );
