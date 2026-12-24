"use client"

import { PlusIcon, SearchXIcon } from "lucide-react"
import { parseAsString, useQueryState, useQueryStates } from "nuqs"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Empty,
  EmptyContent,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { FilterSelect, SearchInput } from "@/components/shared/filters"

import { useProperties } from "../client/use-properties"
import { PropertyCard } from "../components/property-card"
import { PropertyFormDialog } from "../components/property-form-dialog"
import { propertyTypes, provinces } from "../schema"
import { propertyParams } from "../search-params"

export function PropertiesPage() {
  const [filters, setFilters] = useQueryStates(propertyParams)
  const { data: properties } = useProperties(filters)
  // "new" or a property id while the dialog is open.
  const [edit, setEdit] = useQueryState("edit", parseAsString)

  if (!properties) return <PageSkeleton />

  const editing = properties.find((property) => property.id === edit)

  return (
    <Page>
      <PageHeader
        title="Properties"
        description="Open one to manage its rooms, bookings and website."
      >
        <Button onClick={() => setEdit("new")}>
          <PlusIcon />
          Add property
        </Button>
      </PageHeader>
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Search by name" value={filters.q} onChange={(q) => setFilters({ q })} />
        <FilterSelect label="Province" value={filters.province} onChange={(province) => setFilters({ province })} options={["All", ...provinces]} />
        <FilterSelect label="Type" value={filters.type} onChange={(type) => setFilters({ type })} options={["All", ...propertyTypes]} />
        <FilterSelect label="Status" value={filters.status} onChange={(status) => setFilters({ status })} options={["All", "Live", "Setup"]} />
      </div>
      {properties.length > 0 && (
        <Card className="py-0">
          <ul className="divide-y">
            {properties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                onEdit={() => setEdit(property.id)}
              />
            ))}
          </ul>
        </Card>
      )}
      {properties.length === 0 && (
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <SearchXIcon />
              </EmptyMedia>
              <EmptyTitle>No properties found</EmptyTitle>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" onClick={() => setFilters(null)}>
                Clear filters
              </Button>
            </EmptyContent>
          </Empty>
      )}
      {(edit === "new" || editing) && (
        <PropertyFormDialog
          key={edit}
          property={editing}
          onClose={() => setEdit(null)}
        />
      )}
    </Page>
  )
}
