"use client"

import { useState } from "react"
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { SearchInput } from "@/components/shared/filters"
import { TableEmpty } from "@/components/shared/table-empty"
import { TablePagination } from "@/components/shared/table-pagination"

import type { getDataTables } from "../api/admin"
import { useDataRows, useDataTables, useDeleteDataRow, useSaveDataRow } from "../client/use-admin"

type DataColumn = Awaited<ReturnType<typeof getDataTables>>[number]["columns"][number]

export function AdminDataPage() {
  const [{ table, q, page }, setParams] = useQueryStates({
    table: parseAsString.withDefault("organization"),
    q: parseAsString.withDefault(""),
    page: parseAsInteger.withDefault(1),
  })
  const { data: tables } = useDataTables()
  const { data: rows } = useDataRows(table, { q, page: String(page) })
  const remove = useDeleteDataRow()
  const columns = tables?.find((item) => item.name === table)?.columns

  if (!tables) return <PageSkeleton />

  // The first few columns. Edit shows the rest.
  const shown = columns?.slice(0, 5) ?? []

  return (
    <Page>
      <PageHeader title="All data" description="Every table. Changes are saved straight to the database, so check before you delete.">
        {columns && <RowDialog table={table} columns={columns} />}
      </PageHeader>
      <div className="flex flex-wrap items-center gap-3">
        <NativeSelect
          aria-label="Table"
          value={table}
          onChange={(event) => setParams({ table: event.target.value, q: "", page: 1 })}
        >
          {tables.map((item) => (
            <NativeSelectOption key={item.name} value={item.name}>
              {item.name}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <SearchInput placeholder="Search any column" value={q} onChange={(value) => setParams({ q: value, page: 1 })} />
      </div>
      {!rows || !columns ? (
        <PageSkeleton />
      ) : (
        <Card className="gap-0 py-0">
          <Table>
            <TableHeader>
              <TableRow>
                {shown.map((column) => (
                  <TableHead key={column.key}>{column.key}</TableHead>
                ))}
                <TableHead>
                  <span className="sr-only">Action</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.items.map((row) => {
                const key = Object.fromEntries(columns.filter((c) => c.primary).map((c) => [c.key, row[c.key]]))
                return (
                  <TableRow key={Object.values(key).join()}>
                    {shown.map((column) => (
                      <TableCell key={column.key} className="max-w-56 truncate">
                        {row[column.key] || "-"}
                      </TableCell>
                    ))}
                    <TableCell className="text-right whitespace-nowrap">
                      <RowDialog table={table} columns={columns} row={row} rowKey={key} />{" "}
                      <ConfirmDialog
                        title={`Delete this ${table} row?`}
                        description="Rows that belong to it are deleted with it. This cannot be undone."
                        confirm="Delete"
                        onConfirm={() => remove.mutate({ table, key })}
                        variant="outline"
                        size="sm"
                        disabled={remove.isPending}
                      >
                        Delete
                      </ConfirmDialog>
                    </TableCell>
                  </TableRow>
                )
              })}
              {rows.items.length === 0 && <TableEmpty columns={shown.length + 1} title="No rows" />}
            </TableBody>
          </Table>
          <TablePagination page={page} total={rows.total} noun="rows" onPageChange={(value) => setParams({ page: value })} />
        </Card>
      )}
    </Page>
  )
}

// Adds a row, or edits the one that is given.
function RowDialog({
  table,
  columns,
  row,
  rowKey,
}: {
  table: string
  columns: DataColumn[]
  row?: Record<string, string>
  rowKey?: Record<string, string>
}) {
  const [open, setOpen] = useState(false)
  const [values, setValues] = useState<Record<string, string>>({})
  const save = useSaveDataRow()

  function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    // Only what was changed is sent, so the other columns stay exactly as they are.
    const changed = Object.fromEntries(Object.entries(values).filter(([key, value]) => value !== (row?.[key] ?? "")))
    save.mutate(
      { table, key: rowKey, values: changed },
      {
        onSuccess: () => {
          toast.add({ title: "Saved", type: "success" })
          setOpen(false)
        },
      }
    )
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) setValues(row ?? {})
        setOpen(next)
      }}
    >
      <DialogTrigger render={<Button variant={row ? "outline" : "default"} size="sm" />}>
        {row ? "Edit" : "Add row"}
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <form onSubmit={onSubmit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>
              {row ? "Edit" : "Add"} {table}
            </DialogTitle>
            <DialogDescription>Empty means no value. Dates look like 2026-12-31T09:00:00Z.</DialogDescription>
          </DialogHeader>
          {columns.map((column) => {
            const props = {
              id: column.key,
              value: values[column.key] ?? "",
              disabled: !!row && column.primary,
              required: !row && column.required,
              onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
                setValues((current) => ({ ...current, [column.key]: event.target.value })),
            }
            return (
              <div key={column.key} className="grid gap-1.5">
                <Label htmlFor={column.key}>{column.key}</Label>
                {column.options ? (
                  <NativeSelect {...props}>
                    <NativeSelectOption value="">-</NativeSelectOption>
                    {column.options.map((option) => (
                      <NativeSelectOption key={option} value={option}>
                        {option}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                ) : column.type === "json" ? (
                  <Textarea {...props} className="font-mono text-xs" />
                ) : (
                  <Input {...props} type={column.type === "number" ? "number" : "text"} />
                )}
              </div>
            )
          })}
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={save.isPending}>
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
