import { hc } from "hono/client";
import type { AppType } from "@/app/api/[[...route]]/route";

const baseUrl = process.env.BETTER_AUTH_URL!;
if (!baseUrl) {
  throw new Error("BETTER_AUTH_URL is not set");
}

export const api = hc<AppType>(baseUrl).api.v1;
