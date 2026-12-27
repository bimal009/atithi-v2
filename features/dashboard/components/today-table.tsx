"use client"

import Link from "next/link"
import { parseAsStringLiteral, useQueryState } from "nuqs"

import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChannelLabel } from "@/components/shared/channel-label"
import { TableEmpty } from "@/components/shared/table-empty"
import { TwoLine } from "@/components/shared/two-line"
import { UserAvatar } from "@/components/shared/user-avatar"
import { formatNumber, plural, todayDate } from "@/lib/format"
import { SOURCE_CHANNEL } from "@/features/reservations/schema"

import type { Dashboard } from "../api/dashboard"

const TABS = {
  Arriving: (item: Dashboard["today"][number]) =>
    item.checkIn === todayDate() && item.status === "Confirmed",
  Leaving: (item: Dashboard["today"][number]) =>
    item.checkOut === todayDate() && item.status === "Checked in",
  "In house": (item: Dashboard["today"][number]) => item.status === "Checked in",
  Requests: (item: Dashboard["today"][number]) => item.status === "Pending",
}

const tabNames = ["Arriving", "Leaving", "In house", "Requests"] as const

export function TodayTable({
  reservations,
  base,
}: {
  reservations: Dashboard["today"]
  base: string
}) {
  const [tab, setTab] = useQueryState(
    "tab",
    parseAsStringLiteral(tabNames).withDefault("Arriving")
  )
  const rows = reservations.filter(TABS[tab]).slice(0, 8)

  return (
    <Card className="gap-0 py-0">
      <ScrollArea className="border-b">
        <Tabs value={tab} onValueChange={(value) => setTab(value)} className="p-3">
          <TabsList variant="line">
            {tabNames.map((name) => (
              <TabsTrigger key={name} value={name}>
                {name}
                <span className="text-xs font-normal text-muted-foreground tabular-nums">
                  {reservations.filter(TABS[name]).length}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <ScrollBar orientation="horizontal" className="max-md:hidden" />
      </ScrollArea>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Guest</TableHead>
            <TableHead>Room</TableHead>
            <TableHead>Source</TableHead>
            <TableHead className="text-right">To collect</TableHead>
            <TableHead>
              <span className="sr-only">Action</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((item) => (
            <TableRow key={item.id}>
              <TableCell>
                <div className="flex items-center gap-2.5">
                  <UserAvatar name={item.guest.name} />
                  <TwoLine
                    title={item.guest.name}
                    description={`${item.id}, ${plural(item.adults, "adult")}`}
                  />
                </div>
              </TableCell>
              <TableCell>
                <TwoLine title={`Room ${item.room.number}`} description={item.roomType.name} />
              </TableCell>
              <TableCell>
                <ChannelLabel channel={SOURCE_CHANNEL[item.source]} />
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {item.paidAmount >= item.total ? "Paid" : formatNumber(item.total - item.paidAmount)}
              </TableCell>
              <TableCell className="text-right">
                <Link
                  href={`${base}/reservations/${item.id}`}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  Open
                </Link>
              </TableCell>
            </TableRow>
          ))}
          {rows.length === 0 && <TableEmpty columns={5} title="Nobody here right now" />}
        </TableBody>
      </Table>
    </Card>
  )
}
