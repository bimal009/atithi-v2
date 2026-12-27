import { db } from "@/lib/db/db";
import { availability } from "./../../../features/rates/api/data";
import { ConversationRecord } from "@/features/conversation/schema";

export const getAvailability = async (
  roomTypeId: string,
  startDate: Date,
  endDate: Date,
) => {
  const availability = await db.query.room.findFirst({
    where: {},
  });
};
