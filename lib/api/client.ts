import { hc } from "hono/client";
import type { AppType } from "@/app/api/[[...route]]/route";

const baseUrl =
  typeof window === "undefined"
    ? process.env.BETTER_AUTH_URL!
    : window.location.origin;

export const api = hc<AppType>(baseUrl).api.v1;
