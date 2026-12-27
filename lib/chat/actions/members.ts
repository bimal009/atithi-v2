import { eq } from "drizzle-orm";

import { AssistantRecord } from "@/features/assistant/schema";
import { ConversationRecord } from "@/features/conversation/schema";
import { PERMISSIONS } from "@/features/member/permissions";
import { PropertyRecord } from "@/features/properties/schema";
import { db } from "@/lib/db/db";
import { conversation as conversationTable } from "@/lib/db/schema/conversation";

export const inboxMembers = ({
  id,
  organizationId,
}: Pick<PropertyRecord, "id" | "organizationId">) => ({
  organizationId,
  OR: [
    { role: { ne: "Member" as const } },
    { properties: { propertyId: id, role: { in: PERMISSIONS.inbox.view } } },
  ],
});

export const assignMember = async (
  property: PropertyRecord,
  conversation: ConversationRecord,
  assistant: AssistantRecord,
  memberId?: string,
) => {
  const findMember = async (id: string) => {
    const member = await db.query.member.findFirst({
      where: {
        id,
        status: "Active",
        ...inboxMembers(property),
      },
      columns: { id: true },
    });
    return member?.id;
  };

  try {
    let assigneeId: string | undefined;

    if (memberId) {
      assigneeId = await findMember(memberId);
      if (!assigneeId) return null;
    } else if (conversation.assignedMemberId) {
      assigneeId = conversation.assignedMemberId;
    } else if (assistant.handOverMemberId) {
      assigneeId = await findMember(assistant.handOverMemberId);
    }

    if (!assigneeId) {
      const members = await db.query.member.findMany({
        where: {
          status: "Active",
          ...inboxMembers(property),
        },
        columns: { id: true },
        extras: {
          conversationCount: (member) =>
            db.$count(
              conversationTable,
              eq(conversationTable.assignedMemberId, member.id),
            ),
        },
      });
      const leastBusy = members.reduce<(typeof members)[number] | undefined>(
        (current, member) =>
          !current || member.conversationCount < current.conversationCount
            ? member
            : current,
        undefined,
      );
      assigneeId = leastBusy?.id;
    }

    if (!assigneeId) return null;

    await db
      .update(conversationTable)
      .set({ assignedMemberId: assigneeId, handledBy: "staff" })
      .where(eq(conversationTable.id, conversation.id));

    return assigneeId;
  } catch (error) {
    console.error("assignMember failed", error);
    return null;
  }
};
