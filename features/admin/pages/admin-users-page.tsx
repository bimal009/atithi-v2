"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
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
import { Card } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { SearchInput } from "@/components/shared/filters"
import { InputField, SelectField } from "@/components/shared/form-fields"
import { StatusBadge } from "@/components/shared/status-badge"
import { TableEmpty } from "@/components/shared/table-empty"
import { TablePagination } from "@/components/shared/table-pagination"
import { TwoLine } from "@/components/shared/two-line"
import { toast } from "@/components/ui/toast"
import { USER_ROLES } from "@/lib/db/schema/auth"
import { formatDate } from "@/lib/format"

import { useAdminUsers, useBanUser, useDeleteUser, useUpdateUser } from "../client/use-admin"
import { updateUserSchema, type UpdateUser } from "../schema"

export function AdminUsersPage() {
  const [{ q, page }, setParams] = useQueryStates({
    q: parseAsString.withDefault(""),
    page: parseAsInteger.withDefault(1),
  })
  const { data: users } = useAdminUsers({ q, page: String(page) })
  const ban = useBanUser()
  const remove = useDeleteUser()

  if (!users) return <PageSkeleton />

  return (
    <Page>
      <PageHeader title="Users" description="Everyone with an account." />
      <SearchInput placeholder="Name or email" value={q} onChange={(value) => setParams({ q: value, page: 1 })} />
      <Card className="gap-0 py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Hotel</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>
                <span className="sr-only">Action</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.items.map(({ id, name, email, role, banned, createdAt, organization }) => (
              <TableRow key={id}>
                <TableCell>
                  <TwoLine title={name} description={email} />
                </TableCell>
                <TableCell>{organization?.name ?? "None"}</TableCell>
                <TableCell className="capitalize">{role}</TableCell>
                <TableCell className="tabular-nums">{formatDate(createdAt, "d MMM yyyy")}</TableCell>
                <TableCell>
                  <StatusBadge status={banned ? "Suspended" : "Active"} />
                </TableCell>
                <TableCell className="text-right whitespace-nowrap">
                  <UserDialog userId={id} user={{ name, role }} />{" "}
                  {role !== "admin" && (
                    <ConfirmDialog
                    title={`Delete ${name}?`}
                    description={organization ? `${organization.name}, which they own, is deleted with them. This cannot be undone.` : "Their account is deleted for good."}
                    confirm="Delete"
                    onConfirm={() => remove.mutate(id)}
                    variant="outline"
                    size="sm"
                    disabled={remove.isPending}
                  >
                    Delete
                  </ConfirmDialog>
                  )}{" "}
                  {banned ? (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={ban.isPending}
                      onClick={() => ban.mutate({ userId: id, banned: false })}
                    >
                      Restore
                    </Button>
                  ) : (
                    role !== "admin" && (
                      <ConfirmDialog
                        title={`Suspend ${name}?`}
                        description="They are signed out and cannot use Hi Atithi until you restore them."
                        confirm="Suspend"
                        onConfirm={() => ban.mutate({ userId: id, banned: true })}
                        variant="outline"
                        size="sm"
                        disabled={ban.isPending}
                      >
                        Suspend
                      </ConfirmDialog>
                    )
                  )}
                </TableCell>
              </TableRow>
            ))}
            {users.items.length === 0 && <TableEmpty columns={6} title="Nobody matches" />}
          </TableBody>
        </Table>
        <TablePagination page={page} total={users.total} noun="users" onPageChange={(value) => setParams({ page: value })} />
      </Card>
    </Page>
  )
}

function UserDialog({ userId, user }: { userId: string; user: UpdateUser }) {
  const [open, setOpen] = useState(false)
  const save = useUpdateUser()
  const form = useForm<UpdateUser>({ resolver: zodResolver(updateUserSchema) })

  const onSubmit = form.handleSubmit((values) =>
    save.mutate(
      { userId, ...values },
      {
        onSuccess: () => {
          toast.add({ title: "Saved", type: "success" })
          setOpen(false)
        },
      }
    )
  )

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) form.reset(user)
        setOpen(next)
      }}
    >
      <DialogTrigger render={<Button variant="outline" size="sm" />}>Edit</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Edit {user.name}</DialogTitle>
            <DialogDescription>An admin can see and change every hotel.</DialogDescription>
          </DialogHeader>
          <InputField control={form.control} name="name" label="Name" />
          <SelectField control={form.control} name="role" label="Role" options={USER_ROLES} />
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
