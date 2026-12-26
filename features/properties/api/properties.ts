import type { InferResponseType } from "hono/client";

import { api } from "@/lib/api/client";

import type { PropertyFormValues } from "../schema";

export type Property = Extract<
  InferResponseType<(typeof api.property)[":propertyId"]["$get"]>,
  { success: true }
>["data"];

export async function getProperties(query: NonNullable<Parameters<typeof api.property.$get>[0]>["query"] = {}) {
  const res = await api.property.$get({ query });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return { items: body.data, total: body.meta.total };
}

export async function getProperty(propertyId: string) {
  const res = await api.property[":propertyId"].$get({ param: { propertyId } });
  const body = await res.json();
  if (body.success) return body.data;
  if (body.status === 404) return null;
  throw new Error(body.message);
}

export async function createProperty(values: PropertyFormValues) {
  const res = await api.property.$post({ json: values });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function updateProperty(
  propertyId: string,
  values: PropertyFormValues,
) {
  const res = await api.property[":propertyId"].$patch({
    param: { propertyId },
    json: values,
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function deleteProperty(propertyId: string) {
  const res = await api.property[":propertyId"].$delete({
    param: { propertyId },
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}
