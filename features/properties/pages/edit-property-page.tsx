"use client"

import { notFound, useParams } from "next/navigation"

import { toast } from "@/components/ui/toast"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { StatusBadge } from "@/components/shared/status-badge"

import { useProperty, useUpdateProperty } from "../client/use-properties"
import { PropertyForm } from "../components/property-form"

export function EditPropertyPage() {
  const { propertyId } = useParams<{ propertyId: string }>()
  const { data: property } = useProperty(propertyId)
  const updateProperty = useUpdateProperty(propertyId)

  if (property === undefined) return <PageSkeleton />
  if (property === null) notFound()

  return (
    <Page>
      <PageHeader
        back={{ href: "/properties", label: "Properties" }}
        title={
          <>
            {property.name}
            <StatusBadge status={property.status} />
          </>
        }
        description={`${property.rooms} rooms in ${property.city}.`}
      />
      <PropertyForm
        property={property}
        submitLabel="Save changes"
        isPending={updateProperty.isPending}
        onSubmit={(values) =>
          updateProperty.mutate(values, {
            onSuccess: () => toast.add({ title: "Changes saved", type: "success" }),
          })
        }
      />
    </Page>
  )
}
