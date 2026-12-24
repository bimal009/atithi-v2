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
    rooms: r.many.room(),
  },
  roomType: {
    property: r.one.property({
      from: r.roomType.propertyId,
      to: r.property.id,
      optional: false,
    }),
    cover: r.one.file({
      from: r.roomType.coverFileId,
      to: r.file.id,
    }),
    rooms: r.many.room(),
  },
  room: {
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
  },
  file: {
    organization: r.one.organization({
      from: r.file.organizationId,
      to: r.organization.id,
      optional: false,
    }),
  },
}));
