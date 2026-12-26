import type { InferResponseType } from "hono/client";

import { api } from "@/lib/api/client";

import type { CreateFloor } from "../schema";

export type Floor = Extract<
  InferResponseType<(typeof api.floor)[":propertyId"]["$get"]>,
  { success: true }
>["data"][number];

export async function getFloors(propertyId: string, query: NonNullable<Parameters<(typeof api.floor)[":propertyId"]["$get"]>[0]>["query"] = {}) {
  const res = await api.floor[":propertyId"].$get({ param: { propertyId }, query });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return { items: body.data, total: body.meta.total };
}

export async function createFloor(propertyId: string, values: CreateFloor) {
  const res = await api.floor[":propertyId"].$post({ param: { propertyId }, json: values });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function updateFloor(floorId: string, values: CreateFloor) {
  const res = await api.floor[":floorId"].$patch({
    param: { floorId },
    json: values,
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function deleteFloor(floorId: string) {
  const res = await api.floor[":floorId"].$delete({ param: { floorId } });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}
