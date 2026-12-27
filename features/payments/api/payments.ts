import type { InferResponseType } from "hono/client";

import { api } from "@/lib/api/client";

export type PaymentRow = Extract<
  InferResponseType<(typeof api.payment.property)[":propertyId"]["$get"]>,
  { success: true }
>["data"][number];

export async function getPayments(
  propertyId: string,
  query: NonNullable<
    Parameters<(typeof api.payment.property)[":propertyId"]["$get"]>[0]
  >["query"] = {},
) {
  const res = await api.payment.property[":propertyId"].$get({
    param: { propertyId },
    query,
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  const totals = Object.fromEntries(
    (body.stats ?? []).map((item) => [item.key, item.value]),
  );
  return { items: body.data, total: body.meta.total, totals };
}
