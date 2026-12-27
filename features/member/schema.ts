import { z } from "zod";

// Owners and admins work across the whole organization. A member has a role at each property.
export const teamRoles = ["Owner", "Admin", "Member"] as const;
export const teamRoleSchema = z.enum(teamRoles, "Choose a role");
export type TeamRole = z.infer<typeof teamRoleSchema>;

export const propertyRoles = ["Manager", "Accountant", "Member"] as const;
export const propertyRoleSchema = z.enum(propertyRoles, "Choose a role");
export type PropertyRole = z.infer<typeof propertyRoleSchema>;

export const memberStatuses = ["Invited", "Active"] as const;
export const memberStatusSchema = z.enum(memberStatuses);
export type MemberStatus = z.infer<typeof memberStatusSchema>;

export const memberSchema = z.object({
  id: z.string(),
  organizationId: z.string(),
  userId: z.string().nullable(),
  name: z.string().min(2, "Enter the full name"),
  email: z.email("Enter a valid email"),
  role: teamRoleSchema,
  status: memberStatusSchema,
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type MemberRecord = z.infer<typeof memberSchema>;

export const memberPropertySchema = z.object({
  memberId: z.string(),
  propertyId: z.string(),
  role: propertyRoleSchema,
});
export type MemberPropertyRecord = z.infer<typeof memberPropertySchema>;

export const createMemberSchema = memberSchema
  .pick({
    name: true,
    email: true,
  })
  .extend({
    role: teamRoleSchema.exclude(["Owner"]),
    properties: z.array(memberPropertySchema.omit({ memberId: true })),
  });

export type CreateMember = z.infer<typeof createMemberSchema>;

export const updateMemberSchema = createMemberSchema
  .pick({ role: true, properties: true })
  .partial();
export type UpdateMember = z.infer<typeof updateMemberSchema>;
