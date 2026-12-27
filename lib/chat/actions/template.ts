import "server-only";

import { HTTPException } from "hono/http-exception";

import type { ConversationRecord } from "@/features/conversation/schema";
import type { TemplateVariable } from "@/features/inbox/schema";
import { db } from "@/lib/db/db";
import { formatDate, formatNpr } from "@/lib/format";
import { ownBookings } from "@/lib/reservations";

// Puts the guest's own details in a template. Throws when one is not known.
export const fillTemplate = async (
  conversation: ConversationRecord,
  text: string,
) => {
  const property = await db.query.property.findFirst({
    where: { id: conversation.propertyId },
    with: {
      settings: { columns: { stay: true } },
      reservations: {
        where: {
          status: { ne: "Cancelled" },
          OR: ownBookings(conversation),
        },
        with: { roomType: { columns: { name: true } } },
        orderBy: { createdAt: "desc" },
        limit: 1,
      },
    },
  });
  if (!property)
    throw new HTTPException(404, { message: "Property not found." });
  const booking = property.reservations[0];

  const known: Record<TemplateVariable, string | null | undefined> = {
    guest_name: conversation.contactName,
    hotel_name: property.name,
    room_type: booking?.roomType.name,
    check_in: booking && formatDate(booking.checkIn, "d MMM yyyy"),
    check_out: booking && formatDate(booking.checkOut, "d MMM yyyy"),
    check_in_time: property.settings?.stay?.checkIn,
    balance_due: booking && formatNpr(booking.total - booking.paidAmount),
    map_link: `https://www.google.com/maps/search/?${new URLSearchParams({
      api: "1",
      query: `${property.name}, ${property.address}`,
    })}`,
  };

  const values: Record<string, string> = {};
  const filled = text.replace(/\{(\w+)\}/g, (_, name: TemplateVariable) => {
    const value = known[name];
    if (!value) {
      throw new HTTPException(409, {
        message: `{${name}} is not known for this guest.`,
      });
    }
    values[name] = value;
    return value;
  });
  return { text: filled, values };
};
