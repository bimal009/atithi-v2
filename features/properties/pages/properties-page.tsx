"use client"

import Link from "next/link"
import { PlusIcon, SearchXIcon } from "lucide-react"
import { useQueryStates } from "nuqs"

import { Button, buttonVariants } from "@/components/ui/button"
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
import { propertyTypes } from "../schema"
import { propertyParams } from "../search-params"

const cities = ["All", "Pokhara", "Kathmandu", "Chitwan", "Lumbini", "Butwal", "Lalitpur"]

export function PropertiesPage() {
  const [filters, setFilters] = useQueryStates(propertyParams)
  const { data: properties } = useProperties(filters)

  if (!properties) return <PageSkeleton />

  return (
    <Page>
      <PageHeader
        title="Properties"
        description="Open one to manage its rooms, bookings and website."
      >
        <Link href="/properties/new" className={buttonVariants()}>
          <PlusIcon />
          Add property
        </Link>
      </PageHeader>
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Search by name or city" value={filters.q} onChange={(q) => setFilters({ q })} />
        <FilterSelect label="City" value={filters.city} onChange={(city) => setFilters({ city })} options={cities} />
        <FilterSelect label="Type" value={filters.type} onChange={(type) => setFilters({ type })} options={["All", ...propertyTypes]} />
        <FilterSelect label="Status" value={filters.status} onChange={(status) => setFilters({ status })} options={["All", "Live", "Setup"]} />
      </div>
      {properties.length > 0 && (
        <Card className="py-0">
          <ul className="divide-y">
            {properties.map((property) => (
              <PropertyCard key={property.id} property={property} />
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
              <EmptyTitle>No properties match</EmptyTitle>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" onClick={() => setFilters(null)}>
                Clear filters
              </Button>
            </EmptyContent>
          </Empty>
      )}
    </Page>
  )
}
