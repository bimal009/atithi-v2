"use client"

import { useRouter } from "next/navigation"

import { toast } from "@/components/ui/toast"
import { Page, PageHeader } from "@/components/layout/page"

import { useCreateProperty } from "../client/use-properties"
import { PropertyForm } from "../components/property-form"

export function NewPropertyPage() {
  const router = useRouter()
  const createProperty = useCreateProperty()

  return (
    <Page>
      <PageHeader
        back={{ href: "/properties", label: "Properties" }}
        title="Add property"
        description="Start with the basics. Rooms, prices and the website come next."
      />
      <PropertyForm
        submitLabel="Save property"
        isPending={createProperty.isPending}
        onSubmit={(values) =>
          createProperty.mutate(values, {
            onSuccess: (property) => {
              toast.add({ title: `${property.name} added`, type: "success" })
              router.push("/properties")
            },
          })
        }
      />
    </Page>
  )
}
