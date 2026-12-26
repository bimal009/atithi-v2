import type { InferResponseType } from "hono/client";
import type { inferParserType } from "nuqs";

import { api } from "@/lib/api/client";

import {
  type PaymentValues,
  type ReservationFormValues,
  type ReservationStatus,
} from "../schema";
import type { reservationParams } from "../search-params";

export type ReservationRow = Extract<
  InferResponseType<typeof api.reservation.$get>,
  { success: true }
>["data"][number];

export type ReservationDetail = Extract<
  InferResponseType<(typeof api.reservation)[":reservationId"]["$get"]>,
  { success: true }
>["data"];

export type ReservationFilters = inferParserType<typeof reservationParams>;
export async function getAllReservations(propertyId: string | null) {
  const res = await (propertyId
    ? api.reservation.property[":propertyId"].$get({
        param: { propertyId },
        query: {},
      })
    : api.reservation.$get({ query: {} }));
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function getReservations(propertyId: string | null, filters: ReservationFilters) {
  const query = { ...filters, page: String(filters.page) }
  const res = await (propertyId
    ? api.reservation.property[":propertyId"].$get({ param: { propertyId }, query })
    : api.reservation.$get({ query }))
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  const counts = Object.fromEntries((body.stats ?? []).map((item) => [item.key, item.value]))
  return { items: body.data, total: body.meta.total, counts }
}

export async function getReservation(reservationId: string) {
  const res = await api.reservation[":reservationId"].$get({
    param: { reservationId },
  });
  if (res.status === 404) return null;
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function getFreeRooms(
  propertyId: string,
  checkIn: string,
  checkOut: string,
) {
  const res = await api.reservation["free-rooms"][":propertyId"].$get({
    param: { propertyId },
    query: { checkIn, checkOut },
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function createReservation(
  propertyId: string,
  values: ReservationFormValues,
) {
  const res = await api.reservation[":propertyId"].$post({
    param: { propertyId },
    json: values,
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function updateReservationStatus(
  reservationId: string,
  status: ReservationStatus,
) {
  const res = await api.reservation[":reservationId"].status.$patch({
    param: { reservationId },
    json: { status },
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function takePayment(
  reservationId: string,
  values: PaymentValues,
) {
  const res = await api.reservation[":reservationId"].payment.$post({
    param: { reservationId },
    json: values,
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export type CalendarData = Extract<
  InferResponseType<(typeof api.reservation.calendar)[":propertyId"]["$get"]>,
  { success: true }
>["data"]

export async function getCalendar(propertyId: string, query: { from: string; to: string; type: string }) {
  const res = await api.reservation.calendar[":propertyId"].$get({ param: { propertyId }, query })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}
