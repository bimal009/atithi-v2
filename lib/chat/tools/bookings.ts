import { addHours } from "date-fns";
import { EmptyFilter } from "drizzle-orm/relations";
import { HTTPException } from "hono/http-exception";
import { tool, type ToolRuntime } from "langchain";
import { z } from "zod";

import {
  CHANNEL_SOURCE,
  NO_PLAN,
  reservationFormSchema,
} from "@/features/reservations/schema";
import { HOLD_HOURS } from "@/lib/constants";
import { db } from "@/lib/db/db";
import { captureError } from "@/lib/posthog";
import { createReservation, ownBookings } from "@/lib/reservations";
import { searchKnowledge } from "../actions/knowledge";
import { quoteSchema } from "../actions/quote";
import { contextSchema } from "./rooms";

// Stops one chat from blocking the whole hotel.
const MAX_HOLDS = 3;

const holdRoomSchema = quoteSchema.extend({
  guest: z.string().describe("Full name the guest gave"),
  phone: z
    .string()
    .describe("Mobile number the guest gave, with the country code when known"),
  email: z.string().nullable().describe("Email the guest gave, or null"),
  nationality: reservationFormSchema.shape.nationality.describe(
    "Use Other when the guest did not say",
  ),
  note: z
    .string()
    .nullable()
    .describe("A request for the stay, such as late arrival, or null"),
});

export const holdRoomTool = tool(
  async ({ email, note, ratePlanId, ...stay }, config: ToolRuntime) => {
    const { propertyId, conversationId, channel } = contextSchema.parse(
      config.context,
    );
    try {
      const holds = await db.query.reservation.findMany({
        where: {
          conversationId,
          status: "Pending",
          holdExpiresAt: { gt: new Date() },
        },
        columns: { id: true },
      });
      if (holds.length >= MAX_HOLDS)
        return "This guest already holds 3 rooms. The team must help with more.";

      const values = reservationFormSchema.safeParse({
        ...stay,
        email: email ?? "",
        note: note ?? "",
        ratePlanId: ratePlanId ?? NO_PLAN,
        source: CHANNEL_SOURCE[channel],
      });
      if (!values.success)
        return `Ask the guest again: ${values.error.issues.map((issue) => issue.message).join(", ")}`;

      const { id, total } = await createReservation(propertyId, values.data, {
        conversationId,
        holdExpiresAt: addHours(new Date(), HOLD_HOURS),
      });
      return {
        bookingId: id,
        status: "Pending",
        heldForHours: HOLD_HOURS,
        total,
      };
    } catch (error) {
      // A full hotel is an answer for the guest, not a fault.
      if (error instanceof HTTPException) return error.message;
      captureError(error, { propertyId, conversationId });
      return "The room could not be held.";
    }
  },
  {
    name: "hold_room",
    description:
      "Hold one room for the guest. Call it once for each room, and only after the guest agreed to the dates, room, guests and total price.",
    schema: holdRoomSchema,
  },
);

export const findBookingsTool = tool(
  async ({ bookingId, phone }, config: ToolRuntime) => {
    const { propertyId, conversationId, channel, contactId } =
      contextSchema.parse(config.context);
    const id = bookingId?.trim().toUpperCase();
    return db.query.reservation.findMany({
      where: {
        propertyId,
        id: id ?? EmptyFilter,
        OR: ownBookings(
          { id: conversationId, channel, externalContactId: contactId },
          id && phone ? { bookingId: id, phone } : undefined,
        ),
      },
      columns: {
        id: true,
        checkIn: true,
        checkOut: true,
        adults: true,
        children: true,
        status: true,
        ratePlanName: true,
        total: true,
        paidAmount: true,
        holdExpiresAt: true,
      },
      with: { roomType: { columns: { name: true } } },
      orderBy: { checkIn: "desc" },
      limit: 5,
    });
  },
  {
    name: "find_bookings",
    description:
      "Find this guest's own bookings. Call it with null values first. If nothing is found, ask for the booking ID and the phone number used, then call it with both.",
    schema: z.object({
      bookingId: z
        .string()
        .nullable()
        .describe("Booking ID such as HA-1A2B3C4D, or null"),
      phone: z
        .string()
        .nullable()
        .describe("Phone number used for the booking, or null"),
    }),
  },
);

export const checkVenuesTool = tool(
  async ({ date, guests }, config: ToolRuntime) => {
    const { propertyId } = contextSchema.parse(config.context);
    const venues = await db.query.venue.findMany({
      where: { propertyId, capacity: guests ? { gte: guests } : EmptyFilter },
      columns: {
        name: true,
        description: true,
        capacity: true,
        price: true,
        priceUnit: true,
      },
      with: {
        bookings: {
          where: { date: date ?? "1970-01-01" },
          columns: { slot: true },
        },
      },
      orderBy: { capacity: "asc" },
    });
    return venues.length
      ? venues
      : "No venue is large enough, or this property has none.";
  },
  {
    name: "check_venues",
    description:
      "List the halls and venues with capacity and price. When a date is given, bookings shows the slots already taken that day. A Full day booking takes every slot.",
    schema: z.object({
      date: z.iso
        .date()
        .nullable()
        .describe("Event date as yyyy-MM-dd, or null"),
      guests: z
        .int()
        .positive()
        .nullable()
        .describe("Number of guests, or null"),
    }),
  },
);

export const searchKnowledgeTool = tool(
  async ({ query }, config: ToolRuntime) => {
    const { propertyId } = contextSchema.parse(config.context);
    try {
      const found = await searchKnowledge(propertyId, query);
      return found.length ? found : "Nothing is written about this.";
    } catch (error) {
      captureError(error, { propertyId });
      return "The search is not available right now.";
    }
  },
  {
    name: "search_knowledge",
    description:
      "Search what the hotel wrote about itself: policies, food, transport, activities, directions and common questions.",
    schema: z.object({
      query: z
        .string()
        .min(2)
        .describe("What the guest wants to know, in a few words"),
    }),
  },
);
