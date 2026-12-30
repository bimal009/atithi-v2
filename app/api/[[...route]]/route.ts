import { Hono } from "hono";
import { handle } from "@hono/vercel";
import type { AuthVariables } from "@/lib/api/middleware";
import { API_BASE_PATH } from "@/lib/constants";
import { errorHandler, notFoundHandler } from "@/lib/errors";

import { adminRoutes } from "./admin";
import { adminDataRoutes } from "./admin-data";
import { assistantRoutes } from "./assistant";
import { authRoutes } from "./auth";
import { chatRoutes } from "./chat";
import { dashboardRoutes } from "./dashboard";
import { floorRoutes } from "./floor";
import { guestRoutes } from "./guest";
import { imageRoutes } from "./image";
import { inboxRoutes } from "./inbox";
import { integrationsRoutes } from "./integrations";
import { facebookRoutes } from "./integrations/facebook";
import { gmailRoutes } from "./integrations/gmail";
import { instagramRoutes } from "./integrations/instagram";
import { whatsappRoutes } from "./integrations/whatsapp";
import { cronRoutes } from "./cron";
import { knowledgeRoutes } from "./knowledge";
import { mediaRoutes } from "./media";
import { subscriptionRoutes } from "./subscription";
import { webhookRoutes } from "./webhook";
import { memberRoutes } from "./member";
import { organizationRoutes } from "./organization";
import { portfolioRoutes } from "./portfolio";
import { reportRoutes } from "./report";
import { websiteRoutes } from "./website";
import { settingsRoutes } from "./settings";
import { replyRoutes } from "./reply";
import { venueBookingRoutes } from "./venue-booking";
import { maintenanceRoutes } from "./maintenance";
import { notificationRoutes } from "./notification";
import { paymentRoutes } from "./payment";
import { priceRoutes } from "./price";
import { propertyRoutes } from "./property";
import { roomRoutes } from "./room";
import { ratePlanRoutes } from "./rate-plan";
import { reservationRoutes } from "./reservation";
import { roomTypeRoutes } from "./room-type";
import { venueRoutes } from "./venue";

export type AppEnv = { Variables: AuthVariables };

const app = new Hono<AppEnv>().basePath(API_BASE_PATH);

app.onError(errorHandler);
app.notFound(notFoundHandler);

const routes = app
  .route("/", authRoutes)
  .route("/organization", organizationRoutes)
  .route("/image", imageRoutes)
  .route("/property", propertyRoutes)
  .route("/room-type", roomTypeRoutes)
  .route("/room", roomRoutes)
  .route("/floor", floorRoutes)
  .route("/venue", venueRoutes)
  .route("/rate-plan", ratePlanRoutes)
  .route("/price", priceRoutes)
  .route("/reservation", reservationRoutes)
  .route("/guest", guestRoutes)
  .route("/payment", paymentRoutes)
  .route("/dashboard", dashboardRoutes)
  .route("/portfolio", portfolioRoutes)
  .route("/report", reportRoutes)
  .route("/website", websiteRoutes)
  .route("/settings", settingsRoutes)
  .route("/reply", replyRoutes)
  .route("/venue-booking", venueBookingRoutes)
  .route("/maintenance", maintenanceRoutes)
  .route("/notification", notificationRoutes)
  .route("/member", memberRoutes)
  .route("/assistant", assistantRoutes)
  .route("/integrations/facebook", facebookRoutes)
  .route("/integrations/instagram", instagramRoutes)
  .route("/integrations/whatsapp", whatsappRoutes)
  .route("/integrations/gmail", gmailRoutes)
  .route("/integrations", integrationsRoutes)
  .route("/webhook", webhookRoutes)
  .route("/cron", cronRoutes)
  .route("/knowledge", knowledgeRoutes)
  .route("/media", mediaRoutes)
  .route("/subscription", subscriptionRoutes)
  .route("/admin/data", adminDataRoutes)
  .route("/admin", adminRoutes)
  .route("/inbox", inboxRoutes)
  .route("/chat", chatRoutes);

export type AppType = typeof routes;

export const GET = handle(routes);
export const POST = handle(routes);
export const PATCH = handle(routes);
export const PUT = handle(routes);
export const DELETE = handle(routes);
