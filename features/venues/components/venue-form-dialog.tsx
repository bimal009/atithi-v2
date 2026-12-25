"use client"

import {
  BanknoteIcon,
  Building2Icon,
  TagIcon,
  TextIcon,
  UsersIcon,
  XIcon,
} from "lucide-react"
import Image from "next/image"
import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { InputField, SelectField, TextareaField } from "@/components/shared/form-fields"
import { ImageUploader } from "@/components/shared/image-uploader"

import { useDeleteImage, useUploadImage } from "@/features/image/client/use-images"
import { MAX_VENUE_IMAGES } from "@/lib/constants"

import type { Venue } from "../api/venues"
import { useSaveVenue } from "../client/use-venues"
import { createVenueSchema, priceUnits, type VenueFormValues } from "../schema"

export function VenueFormDialog({
  propertyId,
  venue,
  onClose,
}: {
  propertyId: string
  // Without a venue the form adds a new one.
  venue?: Venue
  onClose: () => void
}) {
  const save = useSaveVenue(propertyId, venue?.id)
  const form = useForm<VenueFormValues>({
    resolver: zodResolver(createVenueSchema),
    defaultValues: venue
      ? { ...venue, imageIds: [] }
      : { name: "", description: "", priceUnit: "Per plate", imageIds: [] },
  })
  // Saved photos stay until Save, new ones are uploaded as soon as they are picked.
  const [saved, setSaved] = useState(venue?.images ?? [])
  const [photos, setPhotos] = useState<File[]>([])
  const [uploads, setUploads] = useState<{ file: File; id: string }[]>([])
  const [uploading, setUploading] = useState(false)
  const uploadImage = useUploadImage()
  const deleteImage = useDeleteImage()

  function cancel() {
    for (const upload of uploads) deleteImage.mutate(upload.id)
    onClose()
  }

  async function changePhotos(files: File[]) {
    const removed = uploads.filter((upload) => !files.includes(upload.file))
    for (const upload of removed) deleteImage.mutate(upload.id)
    const added = files.filter((file) => !photos.includes(file))
    setPhotos(files)
    setUploads((current) => current.filter((upload) => files.includes(upload.file)))
    if (added.length === 0) return

    setUploading(true)
    for (const file of added) {
      try {
        const { id } = await uploadImage.mutateAsync(file)
        setUploads((current) => [...current, { file, id }])
      } catch (error) {
        setPhotos((current) => current.filter((item) => item !== file))
        toast.add({ title: (error as Error).message, type: "error" })
      }
    }
    setUploading(false)
  }

  const submit = (values: VenueFormValues) => {
    const imageIds = [
      ...saved.map((image) => image.fileId),
      ...photos.flatMap((file) => uploads.find((upload) => upload.file === file)?.id ?? []),
    ]
    save.mutate(
      { ...values, imageIds },
      {
        onSuccess: () => {
          toast.add({ title: venue ? "Changes saved" : `${values.name} added`, type: "success" })
          onClose()
        },
        onError: (error) => toast.add({ title: error.message, type: "error" }),
      },
    )
  }

  return (
    <Dialog open disablePointerDismissal onOpenChange={(open) => !open && !uploading && cancel()}>
      <DialogContent className="flex max-h-[90dvh] flex-col sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{venue ? `Edit ${venue.name}` : "Add venue"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(submit)} noValidate className="flex min-h-0 flex-col gap-4">
          <ScrollArea className="-mx-4 flex min-h-0 flex-col *:data-[slot=scroll-area-viewport]:min-h-0">
            <div className="flex flex-col gap-4 px-4 py-1">
              {saved.length > 0 && (
                <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {saved.map((image) => (
                    <li key={image.fileId} className="relative">
                      <Image src={image.file.url} alt={image.file.name} width={320} height={320} className="aspect-square w-full rounded-lg border object-cover" />
                      <Button
                        type="button"
                        variant="secondary"
                        size="icon-xs"
                        className="absolute top-2 right-2 rounded-full"
                        aria-label={`Remove ${image.file.name}`}
                        onClick={() => setSaved(saved.filter((item) => item.fileId !== image.fileId))}
                      >
                        <XIcon />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
              <ImageUploader
                files={photos}
                onChange={changePhotos}
                maxFiles={MAX_VENUE_IMAGES - saved.length}
                disabled={uploading}
              />
              <InputField control={form.control} name="name" icon={<Building2Icon />} label="Venue name" placeholder="For example, Banquet Hall" />
              <TextareaField control={form.control} name="description" icon={<TextIcon />} placeholder="Ground floor hall with a stage and its own entrance." label="Description" />
              <InputField control={form.control} name="capacity" icon={<UsersIcon />} placeholder="200" label="Capacity" type="number" suffix="guests" />
              <div className="grid gap-4 sm:grid-cols-2">
                <InputField control={form.control} name="price" icon={<BanknoteIcon />} placeholder="25000" label="Price" type="number" prefix="NPR" />
                <SelectField control={form.control} name="priceUnit" icon={<TagIcon />} placeholder="Choose a unit" label="Charged" options={priceUnits} />
              </div>
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button type="button" variant="outline" disabled={uploading} onClick={cancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={save.isPending || uploading}>
              {(save.isPending || uploading) && <Spinner />}
              {venue ? "Save changes" : "Save venue"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
