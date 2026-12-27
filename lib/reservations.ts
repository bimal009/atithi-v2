import "server-only";

import { eq } from "drizzle-orm";
import { HTTPException } from "hono/http-exception";

import type { ConversationRecord } from "@/features/conversation/schema";
import {
  activeStatuses,
  NO_PLAN,
  type ReservationFormValues,
} from "@/features/reservations/schema";
import { getQuote } from "@/lib/chat/actions/quote";
import { db } from "@/lib/db/db";
import { guest, notification, reservation, roomType } from "@/lib/db/schema";
import { formatDate } from "@/lib/format";

type Client = Pick<typeof db, "query">;

// A pending booking keeps its room only until the hold runs out.
const holdsRoom = (checkIn: string, checkOut: string) => ({
  status: { in: activeStatuses },
  checkIn: { lt: checkOut },
  checkOut: { gt: checkIn },
  OR: [
    { status: { ne: "Pending" as const } },
    { holdExpiresAt: { isNull: true as const } },
    { holdExpiresAt: { gt: new Date() } },
  ],
});

export const findFreeRooms = (
  client: Client,
  propertyId: string,
  checkIn: string,
  checkOut: string,
) =>
  client.query.room.findMany({
    where: {
      propertyId,
      status: { ne: "Out of order" },
      NOT: { reservations: holdsRoom(checkIn, checkOut) },
    },
    orderBy: { number: "asc" },
  });

// An expired hold may have lost its room to somebody else.
export const isRoomTaken = async (
  client: Client,
  booking: typeof reservation.$inferSelect,
) =>
  !!(await client.query.reservation.findFirst({
    where: {
      id: { ne: booking.id },
      roomId: booking.roomId,
      ...holdsRoom(booking.checkIn, booking.checkOut),
    },
    columns: { id: true },
  }));

const lastDigits = (phone: string) => `%${phone.replace(/\D/g, "").slice(-10)}`;

// The bookings a chat may see. WhatsApp and Gmail prove who is writing. Anyone else
// sees only what was booked in the same chat, or must know both the ID and its phone.
export const ownBookings = (
  {
    id,
    channel,
    externalContactId,
  }: Pick<ConversationRecord, "id" | "channel" | "externalContactId">,
  claimed?: { bookingId: string; phone: string },
) => [
  { conversationId: id },
  ...(channel === "whatsapp"
    ? [{ guest: { phone: { like: lastDigits(externalContactId) } } }]
    : []),
  ...(channel === "gmail"
    ? [{ guest: { email: { ilike: externalContactId } } }]
    : []),
  ...(claimed && claimed.phone.replace(/\D/g, "").length >= 8
    ? [
        {
          id: claimed.bookingId,
          guest: { phone: { like: lastDigits(claimed.phone) } },
        },
      ]
    : []),
];

// Used by the front desk and the assistant. Throws when it cannot be booked.
export const createReservation = async (
  propertyId: string,
  values: ReservationFormValues,
  chat?: { conversationId: string; holdExpiresAt: Date },
) => {
  const { checkIn, checkOut, roomTypeId, adults, children } = values;
  const quote = await getQuote(propertyId, {
    checkIn,
    checkOut,
    roomTypeId,
    adults,
    children,
    ratePlanId: values.ratePlanId === NO_PLAN ? null : values.ratePlanId,
  });

  return db.transaction(async (tx) => {
    // The lock makes two bookings for the same room type wait for each other.
    await tx
      .select()
      .from(roomType)
      .where(eq(roomType.id, roomTypeId))
      .for("update");
    const free = await findFreeRooms(tx, propertyId, checkIn, checkOut);
    const picked = free.find((item) => item.roomTypeId === roomTypeId);
    if (!picked) {
      throw new HTTPException(409, {
        message: `No ${quote.roomType} room is free for these dates.`,
      });
    }

    const phone = values.phone.replace(/[\s-]/g, "");
    const contact = {
      name: values.guest,
      email: values.email,
      nationality: values.nationality,
    };
    const [savedGuest] = await tx
      .insert(guest)
      .values({ ...contact, phone, propertyId })
      .onConflictDoUpdate({
        target: [guest.propertyId, guest.phone],
        // In a chat anyone can type a phone number, so a known guest is not changed from there.
        // A booking without an email keeps the one we already have.
        set: chat
          ? { phone }
          : { ...contact, email: values.email || undefined },
      })
      .returning();

    const [inserted] = await tx
      .insert(reservation)
      .values({
        propertyId,
        guestId: savedGuest.id,
        roomTypeId,
        roomId: picked.id,
        checkIn,
        checkOut,
        adults,
        children,
        source: values.source,
        note: values.note,
        ratePlanName: quote.ratePlan,
        nightlyPrices: quote.nightlyPrices,
        serviceCharge: quote.serviceCharge,
        vat: quote.vat,
        total: quote.total,
        ...(chat && { ...chat, status: "Pending" as const }),
      })
      .returning();
    await tx.insert(notification).values({
      propertyId,
      kind: "booking",
      title: chat ? "Room held from chat" : "New reservation",
      description: `${values.guest}, ${quote.roomType}, ${formatDate(checkIn, "d MMM")} to ${formatDate(checkOut, "d MMM")}`,
      href: `/properties/${propertyId}/reservations/${inserted.id}`,
    });
    return inserted;
  });
};
