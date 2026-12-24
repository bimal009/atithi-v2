import { SearchXIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { TableCell, TableRow } from "@/components/ui/table"

export function TableEmpty({
  columns,
  title,
  onClear,
}: {
  columns: number
  title: string
  onClear?: () => void
}) {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell colSpan={columns}>
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchXIcon />
            </EmptyMedia>
            <EmptyTitle>{title}</EmptyTitle>
            {onClear && (
              <EmptyDescription>
                Check the spelling or change the filters.
              </EmptyDescription>
            )}
          </EmptyHeader>
          {onClear && (
            <EmptyContent>
              <Button variant="outline" size="sm" onClick={onClear}>
                Clear filters
              </Button>
            </EmptyContent>
          )}
        </Empty>
      </TableCell>
    </TableRow>
  )
}
