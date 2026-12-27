import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";

import { staySchema, updateSettingsSchema, type Settings } from "@/features/settings/schema";
import {
  requireAccess,
  requireAuth,
  requireOrganization,
  requirePlan,
  requireProperty,
  type PropertyVariables,
} from "@/lib/api/middleware";
import { ok } from "@/lib/api/response";
import { SERVICE_CHARGE_RATE, VAT_RATE } from "@/lib/constants";
import { db } from "@/lib/db/db";
import { property, propertySettings } from "@/lib/db/schema";

const alerts = [
  "New reservation",
  "Cancellation or change",
  "Guest waiting over 30 minutes",
  "Payment received",
  "Room out of order",
  "Daily summary at 08:00",
];

export const settingsRoutes = new Hono<{ Variables: PropertyVariables }>()
  .use(requireAuth, requireOrganization, requirePlan, requireAccess("settings"))
  .get("/property/:propertyId", requireProperty, async (c) => {
    const found = c.get("property");
    const saved = await db.query.propertySettings.findFirst({ where: { propertyId: found.id } });

    // A property that has never saved a tab sees these starting values.
    const settings: Settings = {
      general: {
        name: found.name,
        phone: found.phone,
        email: found.email,
        address: found.address,
        ...(saved?.stay ?? {
          invoiceDates: "AD and BS together",
          checkIn: "14:00",
          checkOut: "11:00",
          prefix: "HA",
        }),
      },
      policies: saved?.policies ?? {
        cancellation: "Flexible",
        noShow: "First night",
        takeDeposit: false,
        deposit: 0,
        releaseAfter: 24,
        houseRules: "",
      },
      taxes: saved?.taxes ?? {
        serviceCharge: SERVICE_CHARGE_RATE * 100,
        vat: VAT_RATE * 100,
        display: "With tax on the website",
        vatNumber: "",
      },
      notifications: saved?.notifications ?? {
        alerts: alerts.map((name) => ({ name, inApp: true, email: false, whatsapp: false })),
        quietTime: false,
      },
      security: saved?.security ?? {
        twoStep: false,
        logoutAfter: "30 minutes",
        hotelNetworkOnly: false,
        pinForRefunds: false,
        pinForDiscounts: false,
        pinForExport: false,
        hideIdPhotos: false,
        hidePhones: false,
      },
    };
    return ok(c, settings);
  })
  .patch(
    "/property/:propertyId",
    zValidator("json", updateSettingsSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    requireProperty,
    async (c) => {
      const { general, ...tabs } = c.req.valid("json");
      const propertyId = c.get("property").id;
      const values = { ...tabs, ...(general && { stay: staySchema.parse(general) }) };

      await db.transaction(async (tx) => {
        if (general) {
          const { name, phone, email, address } = general;
          await tx.update(property).set({ name, phone, email, address }).where(eq(property.id, propertyId));
        }
        await tx
          .insert(propertySettings)
          .values({ propertyId, ...values })
          .onConflictDoUpdate({ target: propertySettings.propertyId, set: values });
      });
      return ok(c, propertyId, "Saved.");
    },
  );
