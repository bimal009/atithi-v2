import { hc } from "hono/client";
import type { AppType } from "@/app/api/[[...route]]/route";

const API_URL = process.env.BETTER_AUTH_URL!;
if (!API_URL) {
  throw new Error("BETTER_AUTH_URL is not set");
}
export const api = hc<AppType>(API_URL).api;
