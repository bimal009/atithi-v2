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
    files: r.many.file({
      from: r.property.id.through(r.propertyFile.propertyId),
      to: r.file.id.through(r.propertyFile.fileId),
    }),
  },
  file: {
    properties: r.many.property(),
    organization: r.one.organization({
      from: r.file.organizationId,
      to: r.organization.id,
      optional: false,
    }),
  },
}));
