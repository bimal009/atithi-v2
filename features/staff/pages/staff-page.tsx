import { MembersTable } from "@/features/member/components/members-table"

export function StaffPage({ propertyId }: { propertyId: string }) {
  return <MembersTable propertyId={propertyId} title="Staff" description="People who can open this property." />
}
