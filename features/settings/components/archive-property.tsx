"use client"

import {
  ArchiveIcon,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { InputField } from "@/components/shared/form-fields"
import { SectionCard } from "@/components/shared/section-card"
import { SettingRow } from "@/components/shared/setting-row"

export function ArchiveProperty({ name }: { name: string }) {
  const router = useRouter()
  const form = useForm({
    resolver: zodResolver(
      z.object({ name: z.literal(name, `Type ${name} exactly`) })
    ),
    defaultValues: { name: "" },
  })

  return (
    <SectionCard title="Archive property" className="mt-5 max-w-5xl">
      <SettingRow
        label="Stop taking bookings and hide this property"
        description="Records stay available. Only the owner can do this."
      >
        <AlertDialog>
          <AlertDialogTrigger render={<Button variant="destructive" />}>
            Archive
          </AlertDialogTrigger>
          <AlertDialogContent>
            <form
              onSubmit={form.handleSubmit(() => {
                toast.add({
                  title: "Not connected yet",
                  description: "Archiving will work when the backend is ready.",
                  type: "info",
                })
                router.push("/properties")
              })}
              noValidate
              className="grid gap-4"
            >
              <AlertDialogHeader>
                <AlertDialogTitle>Archive {name}?</AlertDialogTitle>
                <AlertDialogDescription>
                  The website goes offline and stops taking bookings.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <InputField control={form.control} name="name" icon={<ArchiveIcon />} placeholder="Property name" label={`Type ${name} to confirm`} autoComplete="off" />
              <AlertDialogFooter>
                <AlertDialogCancel>Keep property</AlertDialogCancel>
                <Button type="submit" variant="destructive">
                  Archive property
                </Button>
              </AlertDialogFooter>
            </form>
          </AlertDialogContent>
        </AlertDialog>
      </SettingRow>
    </SectionCard>
  )
}
