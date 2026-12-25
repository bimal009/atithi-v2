"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

// Tabs where every tab is its own page.
export function LinkTabs({ items }: { items: { label: string; href: string }[] }) {
  const pathname = usePathname()

  return (
    <ScrollArea>
      <Tabs value={pathname} className="pb-1">
        <TabsList variant="line">
          {items.map((item) => (
            <TabsTrigger
              key={item.href}
              value={item.href}
              nativeButton={false}
              render={<Link href={item.href} />}
            >
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <ScrollBar orientation="horizontal" className="max-md:hidden" />
    </ScrollArea>
  )
}
