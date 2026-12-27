"use client"

import { useState } from "react"
import { PencilIcon, PlusIcon, TagIcon, Trash2Icon } from "lucide-react"
import { useQueryState } from "nuqs"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Empty,
  EmptyContent,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { Page, PageHeader } from "@/components/layout/page"
import { TablePagination } from "@/components/shared/table-pagination"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { SectionCard } from "@/components/shared/section-card"
import { StatusBadge } from "@/components/shared/status-badge"
import { formatNumber } from "@/lib/format"
import { useRoomTypes } from "@/features/room-type/client/use-room-type"
import { Can } from "@/features/member/components/can"

import { useDeleteRatePlan, useRatePlanPage } from "../client/use-rates"
import { mealPlanLabels, RatePlanFormDialog } from "../components/rate-plan-form-dialog"

export function RatePlansPage({ propertyId }: { propertyId: string }) {
  const [page, setPage] = useState(1)
  const { data: paged } = useRatePlanPage(propertyId, { page: String(page) })
  const plans = paged?.items
  const { data: roomTypes } = useRoomTypes(propertyId)
  const deletePlan = useDeleteRatePlan()
  const [edit, setEdit] = useQueryState("edit")
  const editing = plans?.find((plan) => plan.id === edit)

  return (
    <Page>
      <PageHeader
        title="Rate plans"
        description="The deals you sell your rooms on: meals, price and booking rules."
      >
        <Can part="prices">
          <Button onClick={() => setEdit("new")}>
            <PlusIcon />
            Add rate plan
          </Button>
        </Can>
      </PageHeader>

      {!plans || !roomTypes ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : plans.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <TagIcon />
            </EmptyMedia>
            <EmptyTitle>Add your first rate plan</EmptyTitle>
          </EmptyHeader>
          <EmptyContent>
            <Can part="prices">
              <Button onClick={() => setEdit("new")}>
                <PlusIcon />
                Add rate plan
              </Button>
            </Can>
          </EmptyContent>
        </Empty>
      ) : (
        <>
          <Card className="py-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Rate plan</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Meals</TableHead>
                  <TableHead>Cancellation</TableHead>
                  <TableHead>Deposit</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {plans.map((plan) => (
                  <TableRow key={plan.id}>
                    <TableCell className="font-medium">{plan.name}</TableCell>
                    <TableCell>
                      {[
                        plan.extraPerNight && `+NPR ${formatNumber(plan.extraPerNight)}`,
                        plan.discountPercent && `${plan.discountPercent}% off`,
                      ]
                        .filter(Boolean)
                        .join(", ") || "Room price"}
                    </TableCell>
                    <TableCell>{mealPlanLabels[plan.mealPlan]}</TableCell>
                    <TableCell>
                      {plan.refundable
                        ? `Free until ${plan.freeCancelHours} hours before`
                        : "Non-refundable"}
                    </TableCell>
                    <TableCell>{plan.depositPercent ? `${plan.depositPercent}%` : "At property"}</TableCell>
                    <TableCell>
                      <StatusBadge status={plan.active ? "Active" : "Paused"} />
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap">
                      <Can part="prices">
                        <Button variant="ghost" size="sm" aria-label={`Edit ${plan.name}`} onClick={() => setEdit(plan.id)}>
                          <PencilIcon />
                          Edit
                        </Button>
                      </Can>
                      <Can part="prices">
                        <ConfirmDialog
                          variant="destructive"
                          size="sm"
                          aria-label={`Delete ${plan.name}`}
                          disabled={deletePlan.isPending}
                          title={`Delete ${plan.name}?`}
                          description="The rate plan is removed. You cannot undo this."
                          confirm="Delete plan"
                          onConfirm={() =>
                            toast.promise(deletePlan.mutateAsync(plan.id), {
                              loading: { title: "Deleting" },
                              success: { title: `${plan.name} deleted`, type: "success" },
                              error: (error: Error) => ({ title: error.message, type: "error" }),
                            })
                          }
                        >
                          <Trash2Icon />
                          Delete
                        </ConfirmDialog>
                      </Can>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
          <SectionCard title="What guests pay per night" description="For plans on sale. Choose a room type's plans on the Room types page." flush>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Rate plan</TableHead>
                  {roomTypes.map((type) => (
                    <TableHead key={type.id} className="text-right">
                      {type.name}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody className="tabular-nums">
                {plans
                  .filter((plan) => plan.active)
                  .map((plan) => (
                    <TableRow key={plan.id}>
                      <TableCell>{plan.name}</TableCell>
                      {roomTypes.map((type) => {
                        const link = plan.roomTypes.find((item) => item.roomTypeId === type.id)
                        return (
                          <TableCell key={type.id} className="text-right">
                            {link
                              ? formatNumber(Math.round(((type.basePrice + (link.extraPerNight ?? plan.extraPerNight)) * (100 - plan.discountPercent)) / 100))
                              : "Not sold"}
                          </TableCell>
                        )
                      })}
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </SectionCard>
        </>
      )}

      {(edit === "new" || editing) && (
        <RatePlanFormDialog key={edit} propertyId={propertyId} plan={editing} onClose={() => setEdit(null)} />
      )}
      {paged && paged.total > 0 && (
        <div className="panel">
          <TablePagination page={page} total={paged.total} noun="rate plans" onPageChange={setPage} />
        </div>
      )}
    </Page>
  )
}
