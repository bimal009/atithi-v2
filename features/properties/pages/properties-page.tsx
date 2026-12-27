"use client"

import { Building2Icon, PlusIcon, SearchXIcon } from "lucide-react"
import { parseAsString, useQueryState, useQueryStates } from "nuqs"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Page, PageHeader } from "@/components/layout/page"
import { FilterSelect, SearchInput } from "@/components/shared/filters"
import { TablePagination } from "@/components/shared/table-pagination"
import { Can } from "@/features/member/components/can"

import { usePropertyPage } from "../client/use-properties"
import { PropertyCard, PropertyCardSkeleton } from "../components/property-card"
import { PropertyFormDialog } from "../components/property-form-dialog"
import { propertyTypes, provinces } from "../schema"
import { propertyParams } from "../search-params"

export function PropertiesPage() {
  const [filters, setFilters] = useQueryStates(propertyParams)
  const { q, province, type, status } = filters
  const { data } = usePropertyPage({ q, province, type, status, page: String(filters.page) })
  const properties = data?.items
  // "new" or a property id while the dialog is open.
  const [edit, setEdit] = useQueryState("edit", parseAsString)

  const editing = properties?.find((property) => property.id === edit)
  const filtered =
    filters.q !== "" ||
    [filters.province, filters.type, filters.status].some((value) => value !== "All")

  return (
    <Page>
      <PageHeader
        title="Properties"
        description="Open one to manage its rooms, bookings and website."
      >
        <Can part="settings">
          <Button onClick={() => setEdit("new")}>
            <PlusIcon />
            Add property
          </Button>
        </Can>
      </PageHeader>
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Search by name" value={filters.q} onChange={(q) => setFilters({ q, page: 1 })} />
        <FilterSelect label="Province" value={filters.province} onChange={(province) => setFilters({ province, page: 1 })} options={["All", ...provinces]} />
        <FilterSelect label="Type" value={filters.type} onChange={(type) => setFilters({ type, page: 1 })} options={["All", ...propertyTypes]} />
        <FilterSelect label="Status" value={filters.status} onChange={(status) => setFilters({ status, page: 1 })} options={["All", "Live", "Setup"]} />
      </div>
      {!properties && (
        <ul
          role="status"
          aria-label="Loading properties"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
        >
          {Array.from({ length: 4 }, (_, index) => (
            <PropertyCardSkeleton key={index} />
          ))}
        </ul>
      )}
      {properties && properties.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {properties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              onEdit={() => setEdit(property.id)}
            />
          ))}
        </ul>
      )}
      {properties?.length === 0 && (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              {filtered ? <SearchXIcon /> : <Building2Icon />}
            </EmptyMedia>
            <EmptyTitle>
              {filtered ? "No properties match" : "Add your first property"}
            </EmptyTitle>
          </EmptyHeader>
          <EmptyContent>
            {filtered ? (
              <Button variant="outline" onClick={() => setFilters(null)}>
                Clear filters
              </Button>
            ) : (
              <Can part="settings">
                <Button onClick={() => setEdit("new")}>
                  <PlusIcon />
                  Add property
                </Button>
              </Can>
            )}
          </EmptyContent>
        </Empty>
      )}
      {data && data.total > 0 && (
        <TablePagination page={filters.page} total={data.total} noun="properties" onPageChange={(page) => setFilters({ page })} />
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
