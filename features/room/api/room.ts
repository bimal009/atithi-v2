import type { InferResponseType } from "hono/client";

import { api } from "@/lib/api/client";

import type { CreateRoom, UpdateCleaning, UpdateRoom } from "../schema";

export type Room = Extract<
  InferResponseType<(typeof api.room)[":propertyId"]["$get"]>,
  { success: true }
>["data"][number];

export async function getRooms(propertyId: string, query: NonNullable<Parameters<(typeof api.room)[":propertyId"]["$get"]>[0]>["query"] = {}) {
  const res = await api.room[":propertyId"].$get({ param: { propertyId }, query });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return { items: body.data, total: body.meta.total };
}

export async function createRoom(propertyId: string, values: CreateRoom) {
  const res = await api.room[":propertyId"].$post({ param: { propertyId }, json: values });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function updateRoom(roomId: string, values: UpdateRoom) {
  const res = await api.room[":roomId"].$patch({
    param: { roomId },
    json: values,
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function updateCleaning(roomId: string, values: UpdateCleaning) {
  const res = await api.room[":roomId"].cleaning.$patch({ param: { roomId }, json: values });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function deleteRoom(roomId: string) {
  const res = await api.room[":roomId"].$delete({ param: { roomId } });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}
