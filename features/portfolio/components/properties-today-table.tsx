import Image from "next/image"
import Link from "next/link"

import { Progress } from "@/components/ui/progress"
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { TwoLine } from "@/components/shared/two-line"
import { formatNpr } from "@/lib/format"

import type { Portfolio } from "../api/portfolio"

const sum = (properties: Portfolio["properties"], key: "rooms" | "occupied" | "arrivals" | "departures" | "revenue") =>
  properties.reduce((total, property) => total + property[key], 0)

export function PropertiesTodayTable({ properties }: { properties: Portfolio["properties"] }) {
  const occupancy = Math.round((sum(properties, "occupied") / (sum(properties, "rooms") || 1)) * 100)
  const averageRate = Math.round(
    properties.reduce((total, property) => total + property.averageRate * property.occupied, 0) /
      (sum(properties, "occupied") || 1)
  )

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Property</TableHead>
          <TableHead>Occupancy</TableHead>
          <TableHead className="text-right">Arrivals</TableHead>
          <TableHead className="text-right">Departures</TableHead>
          <TableHead className="text-right">Rate tonight</TableHead>
          <TableHead className="text-right">Revenue this month</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {properties.map((property) => {
          const share = property.rooms
            ? Math.round((property.occupied / property.rooms) * 100)
            : 0
          return (
            <TableRow key={property.id}>
              <TableCell>
                <Link href={`/properties/${property.id}`} className="flex items-center gap-3">
                  <Image
                    src={property.cover?.url ?? "/no-photo.svg"}
                    alt=""
                    width={96}
                    height={72}
                    className="h-9 w-12 rounded-md object-cover"
                  />
                  <TwoLine title={property.name} description={property.province} />
                </Link>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2.5 tabular-nums">
                  <Progress value={share} aria-label={`${property.name} occupancy`} className="w-16" />
                  {share}%
                </div>
              </TableCell>
              <TableCell className="text-right tabular-nums">{property.arrivals}</TableCell>
              <TableCell className="text-right tabular-nums">{property.departures}</TableCell>
              <TableCell className="text-right tabular-nums">
                {property.occupied ? formatNpr(property.averageRate) : "None"}
              </TableCell>
              <TableCell className="text-right tabular-nums">{formatNpr(property.revenue)}</TableCell>
            </TableRow>
          )
        })}
      </TableBody>
      <TableFooter>
        <TableRow className="tabular-nums">
          <TableCell>All properties</TableCell>
          <TableCell>{occupancy}%</TableCell>
          <TableCell className="text-right">{sum(properties, "arrivals")}</TableCell>
          <TableCell className="text-right">{sum(properties, "departures")}</TableCell>
          <TableCell className="text-right">{formatNpr(averageRate)}</TableCell>
          <TableCell className="text-right">{formatNpr(sum(properties, "revenue"))}</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}
