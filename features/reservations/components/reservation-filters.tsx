"use client"

import { useQueryStates } from "nuqs"

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FilterSelect, SearchInput } from "@/components/shared/filters"
import { CHANNELS } from "@/lib/constants"
import { useProperties } from "@/features/properties/client/use-properties"

import { reservationParams, reservationTabs } from "../search-params"

const sources = ["All", ...Object.values(CHANNELS).map((channel) => channel.name)]

export function ReservationTabs({ counts }: { counts: Record<string, number> }) {
  const [{ tab }, setParams] = useQueryStates(reservationParams)

  return (
    <Tabs
      value={tab}
      onValueChange={(value) => setParams({ tab: value, page: 1 })}
      className="overflow-x-auto border-b pb-1"
    >
      <TabsList variant="line">
        {reservationTabs.map((item) => (
          <TabsTrigger key={item} value={item}>
            {item}
            <span className="text-xs font-normal text-muted-foreground tabular-nums">
              {counts[item]}
            </span>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}

export function ReservationFilters({ showProperty }: { showProperty?: boolean }) {
  const [params, setParams] = useQueryStates(reservationParams)
  const { data: properties = [] } = useProperties()

  return (
    <div className="flex flex-wrap items-center gap-2">
      <SearchInput
        placeholder="Guest, booking ID or phone"
        value={params.q}
        onChange={(q) => setParams({ q, page: 1 })}
      />
      {showProperty && (
        <FilterSelect
          label="Property"
          value={params.property}
          onChange={(property) => setParams({ property, page: 1 })}
          options={["All", ...properties.map((property) => property.name)]}
        />
      )}
      <FilterSelect
        label="Source"
        value={params.source}
        onChange={(source) => setParams({ source, page: 1 })}
        options={sources}
      />
      <FilterSelect
        label="Payment"
        value={params.payment}
        onChange={(payment) => setParams({ payment, page: 1 })}
        options={["All", "Paid", "Partial", "Unpaid"]}
      />
    </div>
  )
}
