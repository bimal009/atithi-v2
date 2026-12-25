import { z } from "zod";

export const teamRoles = ["Admin", "Manager", "Accountant"] as const;
export const teamRoleSchema = z.enum(teamRoles, "Choose a role");
export type TeamRole = z.infer<typeof teamRoleSchema>;

export const memberStatuses = ["Invited", "Active"] as const;
export const memberStatusSchema = z.enum(memberStatuses);
export type MemberStatus = z.infer<typeof memberStatusSchema>;

export const memberSchema = z.object({
  id: z.string(),
  organizationId: z.string(),
  userId: z.string().nullable(),
  // Empty means every property.
  propertyId: z.string().nullable(),
  name: z.string().min(2, "Enter the full name"),
  email: z.email("Enter a valid email"),
  role: teamRoleSchema,
  status: memberStatusSchema,
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type MemberRecord = z.infer<typeof memberSchema>;

export const createMemberSchema = memberSchema.pick({
  name: true,
  email: true,
  role: true,
  propertyId: true,
});

export type CreateMember = z.infer<typeof createMemberSchema>;

export const updateMemberSchema = memberSchema.pick({ role: true, propertyId: true }).partial();
export type UpdateMember = z.infer<typeof updateMemberSchema>;

// Used by the Team screen, which still runs on sample data.
export const inviteMemberSchema = z.object({
  name: memberSchema.shape.name,
  email: memberSchema.shape.email,
  role: teamRoleSchema,
  access: z.string().min(1, "Choose the access"),
});

export type InviteMemberValues = z.infer<typeof inviteMemberSchema>;

export type TeamMember = {
  id: string;
  name: string;
  role: TeamRole | "Owner";
  access: string;
  twoStep: boolean;
  status: MemberStatus;
  lastActive: string;
};
