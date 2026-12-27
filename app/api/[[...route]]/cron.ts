import { Hono } from "hono";

import { fail, ok } from "@/lib/api/response";
import { db } from "@/lib/db/db";
import { watchInbox } from "@/lib/integrations/gmail";
import { captureError } from "@/lib/posthog";

export const cronRoutes = new Hono()
  // Vercel calls this once a day. Gmail stops sending notices after 7 days.
  .get("/integrations", async (c) => {
    if (!process.env.CRON_SECRET || c.req.header("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
      return fail(c, 401, "unauthorized", "Not allowed.");
    }
    const rows = await db.query.integration.findMany({
      where: { provider: "gmail", status: "active" },
    });
    for (const row of rows) {
      try {
        await watchInbox(row);
      } catch (error) {
        captureError(error, { propertyId: row.propertyId, provider: row.provider });
      }
    }
    return ok(c, rows.length);
  });
