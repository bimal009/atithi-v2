import { z } from "zod";

export const assignableRoles = ["Admin", "Manager", "Accountant"] as const;
export const assignableRoleSchema = z.enum(assignableRoles, "Choose a role");

export const teamRoles = ["Owner", ...assignableRoles] as const;
export const teamRoleSchema = z.enum(teamRoles, "Choose a role");
export type TeamRole = z.infer<typeof teamRoleSchema>;

export const memberStatuses = ["Invited", "Active"] as const;
export const memberStatusSchema = z.enum(memberStatuses);
export type MemberStatus = z.infer<typeof memberStatusSchema>;

export const memberSchema = z.object({
  id: z.string(),
  organizationId: z.string(),
  userId: z.string().nullable(),
  propertyId: z.string().nullable(),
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
});
export type MemberPropertyRecord = z.infer<typeof memberPropertySchema>;

export const createMemberSchema = memberSchema
  .pick({
    name: true,
    email: true,
  })
  .extend({
    role: assignableRoleSchema,
    propertyIds: z.array(z.string()),
  });

export type CreateMember = z.infer<typeof createMemberSchema>;

export const updateMemberSchema = createMemberSchema
  .pick({ role: true, propertyIds: true })
  .partial();
export type UpdateMember = z.infer<typeof updateMemberSchema>;
