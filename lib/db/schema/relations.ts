import { defineRelations } from "drizzle-orm";
import * as schema from "./index";

export const relations = defineRelations(schema, (r) => ({
  user: {
    sessions: r.many.session(),
    accounts: r.many.account(),
    organization: r.one.organization({
      from: r.user.id,
      to: r.organization.ownerId,
    }),
  },
  session: {
    user: r.one.user({
      from: r.session.userId,
      to: r.user.id,
      optional: false,
    }),
  },
  account: {
    user: r.one.user({
      from: r.account.userId,
      to: r.user.id,
      optional: false,
    }),
  },
  organization: {
    owner: r.one.user({
      from: r.organization.ownerId,
      to: r.user.id,
      optional: false,
    }),
    properties: r.many.property(),
    files: r.many.file(),
    members: r.many.member(),
    subscriptions: r.many.subscription(),
    credits: r.many.credit(),
    creditUsage: r.many.creditUsage(),
  },
  credit: {
    organization: r.one.organization({
      from: r.credit.organizationId,
      to: r.organization.id,
      optional: false,
    }),
  },
  creditUsage: {
    organization: r.one.organization({
      from: r.creditUsage.organizationId,
      to: r.organization.id,
      optional: false,
    }),
    property: r.one.property({
      from: r.creditUsage.propertyId,
      to: r.property.id,
    }),
  },
  subscription: {
    organization: r.one.organization({
      from: r.subscription.organizationId,
      to: r.organization.id,
      optional: false,
    }),
  },
  member: {
    organization: r.one.organization({
      from: r.member.organizationId,
      to: r.organization.id,
      optional: false,
    }),
    user: r.one.user({
      from: r.member.userId,
      to: r.user.id,
    }),
    properties: r.many.memberProperty(),
    conversations: r.many.conversation({
      from: r.member.id,
      to: r.conversation.assignedMemberId,
    }),
  },
  memberProperty: {
    member: r.one.member({
      from: r.memberProperty.memberId,
      to: r.member.id,
      optional: false,
    }),
    property: r.one.property({
      from: r.memberProperty.propertyId,
      to: r.property.id,
      optional: false,
    }),
  },
  integration: {
    property: r.one.property({
      from: r.integration.propertyId,
      to: r.property.id,
      optional: false,
    }),
    conversations: r.many.conversation(),
  },
  conversation: {
    property: r.one.property({
      from: r.conversation.propertyId,
      to: r.property.id,
      optional: false,
    }),
    integration: r.one.integration({
      from: r.conversation.integrationId,
      to: r.integration.id,
    }),
    messages: r.many.message(),
    assignedMember: r.one.member({
      from: r.conversation.assignedMemberId,
      to: r.member.id,
    }),
  },
  message: {
    conversation: r.one.conversation({
      from: r.message.conversationId,
      to: r.conversation.id,
      optional: false,
    }),
  },
  knowledge: {
    property: r.one.property({
      from: r.knowledge.propertyId,
      to: r.property.id,
      optional: false,
    }),
  },
  knowledgeChunk: {
    property: r.one.property({
      from: r.knowledgeChunk.propertyId,
      to: r.property.id,
      optional: false,
    }),
  },
  property: {
    organization: r.one.organization({
      from: r.property.organizationId,
      to: r.organization.id,
      optional: false,
    }),
    cover: r.one.file({
      from: r.property.coverFileId,
      to: r.file.id,
    }),
    roomTypes: r.many.roomType(),
    floors: r.many.floor(),
    venues: r.many.venue(),
    settings: r.one.propertySettings({
      from: r.property.id,
      to: r.propertySettings.propertyId,
    }),
    ratePlans: r.many.ratePlan(),
    rooms: r.many.room(),
    reservations: r.many.reservation(),
    assistant: r.one.assistant({
      from: r.property.id,
      to: r.assistant.propertyId,
    }),
    integrations: r.many.integration(),
    conversations: r.many.conversation(),
    knowledgeChunks: r.many.knowledgeChunk(),
    members: r.many.memberProperty(),
  },
  maintenanceIssue: {
    property: r.one.property({
      from: r.maintenanceIssue.propertyId,
      to: r.property.id,
      optional: false,
    }),
  },
  notification: {
    property: r.one.property({
      from: r.notification.propertyId,
      to: r.property.id,
      optional: false,
    }),
  },
  quickReply: {
    property: r.one.property({
      from: r.quickReply.propertyId,
      to: r.property.id,
      optional: false,
    }),
  },
  messageTemplate: {
    property: r.one.property({
      from: r.messageTemplate.propertyId,
      to: r.property.id,
      optional: false,
    }),
  },
  venue: {
    property: r.one.property({
      from: r.venue.propertyId,
      to: r.property.id,
      optional: false,
    }),
    images: r.many.venueImage(),
    bookings: r.many.venueBooking(),
  },
  venueBooking: {
    venue: r.one.venue({
      from: r.venueBooking.venueId,
      to: r.venue.id,
      optional: false,
    }),
  },
  ratePlan: {
    property: r.one.property({
      from: r.ratePlan.propertyId,
      to: r.property.id,
      optional: false,
    }),
    roomTypes: r.many.ratePlanRoomType(),
  },
  ratePlanRoomType: {
    ratePlan: r.one.ratePlan({
      from: r.ratePlanRoomType.ratePlanId,
      to: r.ratePlan.id,
      optional: false,
    }),
    roomType: r.one.roomType({
      from: r.ratePlanRoomType.roomTypeId,
      to: r.roomType.id,
      optional: false,
    }),
  },
  venueImage: {
    venue: r.one.venue({
      from: r.venueImage.venueId,
      to: r.venue.id,
      optional: false,
    }),
    file: r.one.file({
      from: r.venueImage.fileId,
      to: r.file.id,
      optional: false,
    }),
  },
  floor: {
    property: r.one.property({
      from: r.floor.propertyId,
      to: r.property.id,
      optional: false,
    }),
    rooms: r.many.room(),
  },
  roomType: {
    property: r.one.property({
      from: r.roomType.propertyId,
      to: r.property.id,
      optional: false,
    }),
    images: r.many.roomTypeImage(),
    rooms: r.many.room(),
    ratePlans: r.many.ratePlanRoomType(),
    prices: r.many.roomTypePrice(),
    reservations: r.many.reservation(),
  },
  roomTypePrice: {
    roomType: r.one.roomType({
      from: r.roomTypePrice.roomTypeId,
      to: r.roomType.id,
      optional: false,
    }),
  },
  roomTypeImage: {
    roomType: r.one.roomType({
      from: r.roomTypeImage.roomTypeId,
      to: r.roomType.id,
      optional: false,
    }),
    file: r.one.file({
      from: r.roomTypeImage.fileId,
      to: r.file.id,
      optional: false,
    }),
  },
  room: {
    floor: r.one.floor({
      from: r.room.floorId,
      to: r.floor.id,
      optional: false,
    }),
    property: r.one.property({
      from: r.room.propertyId,
      to: r.property.id,
      optional: false,
    }),
    roomType: r.one.roomType({
      from: r.room.roomTypeId,
      to: r.roomType.id,
      optional: false,
    }),
    reservations: r.many.reservation(),
  },
  guest: {
    property: r.one.property({
      from: r.guest.propertyId,
      to: r.property.id,
      optional: false,
    }),
    reservations: r.many.reservation(),
    notes: r.many.guestNote(),
  },
  guestNote: {
    guest: r.one.guest({
      from: r.guestNote.guestId,
      to: r.guest.id,
      optional: false,
    }),
  },
  reservation: {
    property: r.one.property({
      from: r.reservation.propertyId,
      to: r.property.id,
      optional: false,
    }),
    guest: r.one.guest({
      from: r.reservation.guestId,
      to: r.guest.id,
      optional: false,
    }),
    roomType: r.one.roomType({
      from: r.reservation.roomTypeId,
      to: r.roomType.id,
      optional: false,
    }),
    room: r.one.room({
      from: r.reservation.roomId,
      to: r.room.id,
      optional: false,
    }),
    payments: r.many.payment(),
    conversation: r.one.conversation({
      from: r.reservation.conversationId,
      to: r.conversation.id,
    }),
  },
  payment: {
    reservation: r.one.reservation({
      from: r.payment.reservationId,
      to: r.reservation.id,
      optional: false,
    }),
  },
  assistant: {
    handOverMember: r.one.member({
      from: r.assistant.handOverMemberId,
      to: r.member.id,
    }),
    property: r.one.property({
      from: r.assistant.propertyId,
      to: r.property.id,
      optional: false,
    }),
  },
  file: {
    organization: r.one.organization({
      from: r.file.organizationId,
      to: r.organization.id,
      optional: false,
    }),
  },
}));
