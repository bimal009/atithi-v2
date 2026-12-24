import type { InferResponseType } from "hono/client";

import { api } from "@/lib/api/client";

import type { Property, PropertyFormValues } from "../schema";

type Row = Extract<
  InferResponseType<(typeof api.property)[":propertyId"]["$get"]>,
  { success: true }
>["data"];

// Rooms and bookings have no tables yet, so those numbers are zero.
const toProperty = (row: Row): Property => ({
  id: row.id,
  name: row.name,
  type: row.type,
  status: row.status,
  address: row.address,
  province: row.province,
  phone: row.phone,
  email: row.email,
  description: row.description ?? "",
  coverFileId: row.coverFileId,
  image: row.cover?.url ?? "/no-photo.svg",
  rooms: 0,
  occupied: 0,
  arrivals: 0,
  departures: 0,
  averageRate: 0,
  revenue: 0,
  manager: null,
});

export async function getProperties() {
  const res = await api.property.$get();
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data.map(toProperty);
}

export async function getProperty(propertyId: string) {
  const res = await api.property[":propertyId"].$get({ param: { propertyId } });
  const body = await res.json();
  if (body.success) return toProperty(body.data);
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
