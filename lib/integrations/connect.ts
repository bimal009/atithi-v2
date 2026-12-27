import "server-only";

import type { Context } from "hono";
import { eq } from "drizzle-orm";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";

import type { PropertyVariables } from "@/lib/api/middleware";
import type { IntegrationProvider } from "@/lib/core/types";
import { db } from "@/lib/db/db";
import { integration } from "@/lib/db/schema";
import { encrypt } from "@/lib/encrypt";

type Env = { Variables: PropertyVariables };

export const startConnect = (
  c: Context<Env>,
  provider: IntegrationProvider,
) => {
  const state = crypto.randomUUID();
  setCookie(c, `${provider}_connect`, `${state}.${c.get("property").id}`, {
    httpOnly: true,
    secure: true,
    sameSite: "Lax",
    path: "/",
    maxAge: 600,
  });
  return state;
};

export const finishConnect = async (
  c: Context<Env>,
  provider: IntegrationProvider,
) => {
  const [state, propertyId] =
    getCookie(c, `${provider}_connect`)?.split(".") ?? [];
  deleteCookie(c, `${provider}_connect`, { path: "/" });
  if (!state || !propertyId || c.req.query("state") !== state) return null;

  return db.query.property.findFirst({
    where: { AND: [{ id: propertyId }, c.get("access")] },
    columns: { id: true },
  });
};

export const connectPage = (
  propertyId: string,
  provider: IntegrationProvider,
  error?: string,
) =>
  `/properties/${propertyId}/integrations/${provider}${error ? `?${new URLSearchParams({ error })}` : ""}`;

type NewIntegration = Omit<
  typeof integration.$inferInsert,
  "accessToken" | "refreshToken"
> & {
  accessToken: string;
  refreshToken?: string;
};

export const saveIntegration = async ({
  accessToken,
  refreshToken,
  ...data
}: NewIntegration) => {
  const current = await db.query.integration.findFirst({
    where: { propertyId: data.propertyId, provider: data.provider },
  });
  if (current && current.externalAccountId !== data.externalAccountId) {
    throw new Error(
      `${current.accountName ?? "Another account"} is already connected. Disconnect it first.`,
    );
  }

  const values = {
    ...data,
    accessToken: encrypt(accessToken),
    refreshToken: refreshToken && encrypt(refreshToken),
    status: "active" as const,
  };
  const [saved] = await db
    .insert(integration)
    .values(values)
    .onConflictDoUpdate({
      target: [integration.provider, integration.externalAccountId],
      set: values,
      setWhere: eq(integration.propertyId, data.propertyId),
    })
    .returning();
  if (!saved)
    throw new Error(
      `${data.accountName ?? "This account"} is connected to another property.`,
    );
  return saved;
};
