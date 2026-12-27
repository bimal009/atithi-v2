import type { PropertyRole, TeamRole } from "./schema";

const everyone: PropertyRole[] = ["Manager", "Accountant", "Member"];
const frontDesk: PropertyRole[] = ["Manager", "Member"];
const manager: PropertyRole[] = ["Manager"];

// Who sees and who changes each part of a property. Owners and admins can do everything.
export const PERMISSIONS = {
  overview: { view: everyone, edit: everyone },
  bookings: { view: everyone, edit: frontDesk },
  payments: { view: everyone, edit: everyone },
  reports: { view: ["Manager", "Accountant"], edit: [] },
  inbox: { view: frontDesk, edit: frontDesk },
  replies: { view: frontDesk, edit: manager },
  housekeeping: { view: frontDesk, edit: frontDesk },
  rooms: { view: everyone, edit: manager },
  prices: { view: everyone, edit: manager },
  photos: { view: manager, edit: manager },
  website: { view: manager, edit: manager },
  assistant: { view: manager, edit: manager },
  settings: { view: manager, edit: manager },
  staff: { view: manager, edit: [] },
  integrations: { view: [], edit: [] },
} satisfies Record<string, Record<"view" | "edit", PropertyRole[]>>;

export type Part = keyof typeof PERMISSIONS;
export type Action = "view" | "edit";

type Person = {
  role: TeamRole;
  properties: { propertyId: string; role: PropertyRole }[];
};

export const isOrganizationWide = (role: TeamRole) => role !== "Member";

// The properties where a member's role allows this.
export const allowedProperties = (person: Person, part: Part, action: Action) =>
  person.properties
    .filter(({ role }) =>
      (PERMISSIONS[part][action] as PropertyRole[]).includes(role),
    )
    .map(({ propertyId }) => propertyId);

export const can = (
  person: Person,
  propertyId: string,
  part: Part,
  action: Action = "view",
) =>
  isOrganizationWide(person.role) ||
  allowedProperties(person, part, action).includes(propertyId);

// Without a property, one property that allows it is enough.
export const canView = (person: Person, part: Part, propertyId?: string) =>
  propertyId
    ? can(person, propertyId, part)
    : isOrganizationWide(person.role) ||
      allowedProperties(person, part, "view").length > 0;
