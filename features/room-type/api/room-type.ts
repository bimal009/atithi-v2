import type { InferResponseType } from "hono/client";

import { api } from "@/lib/api/client";

import type { RoomTypeFormValues } from "../schema";

export type RoomType = Extract<
  InferResponseType<(typeof api)["room-type"]["$get"]>,
  { success: true }
>["data"][number];

export async function getRoomTypes(propertyId: string) {
  const res = await api["room-type"].$get({ query: { propertyId } });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function createRoomType(
  propertyId: string,
  values: RoomTypeFormValues,
) {
  const res = await api["room-type"].$post({
    query: { propertyId },
    json: values,
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function updateRoomType(
  roomTypeId: string,
  values: RoomTypeFormValues,
) {
  const res = await api["room-type"][":roomTypeId"].$patch({
    param: { roomTypeId },
    json: values,
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function deleteRoomType(roomTypeId: string) {
  const res = await api["room-type"][":roomTypeId"].$delete({
    param: { roomTypeId },
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}
