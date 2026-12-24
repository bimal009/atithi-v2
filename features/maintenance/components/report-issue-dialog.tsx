"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  PlusIcon,
  FlagIcon,
  MapPinIcon,
  TextIcon,
  WrenchIcon,
} from "lucide-react"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { toast } from "@/components/ui/toast"
import { InputField, SelectField, TextareaField } from "@/components/shared/form-fields"

import { useCreateIssue } from "../client/use-maintenance"
import { issueFormSchema, priorities, type IssueFormValues } from "../schema"

export function ReportIssueDialog() {
  const [open, setOpen] = useState(false)
  const createIssue = useCreateIssue()
  const form = useForm<IssueFormValues>({
    resolver: zodResolver(issueFormSchema),
    defaultValues: { title: "", place: "", priority: "Normal", description: "" },
  })

  const onSubmit = form.handleSubmit((values) =>
    createIssue.mutate(values, {
      onSuccess: (issue) => {
        toast.add({ title: `${issue.id} reported`, type: "success" })
        form.reset()
        setOpen(false)
      },
    })
  )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <PlusIcon />
        Report issue
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Report issue</DialogTitle>
          </DialogHeader>
          <InputField control={form.control} name="title" icon={<WrenchIcon />} placeholder="Hot water is not working" label="What is wrong?" />
          <InputField control={form.control} name="place" icon={<MapPinIcon />} label="Where?" placeholder="Room 209" />
          <SelectField control={form.control} name="priority" icon={<FlagIcon />} placeholder="Choose a priority" label="Priority" options={priorities} />
          <TextareaField control={form.control} name="description" icon={<TextIcon />} placeholder="When it started and what you already tried." label="Details (optional)" />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={createIssue.isPending}>
              Report issue
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
