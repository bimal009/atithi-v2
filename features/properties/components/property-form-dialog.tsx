"use client";

import Image from "next/image";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import {
  InputField,
  SelectField,
  TextareaField,
} from "@/components/shared/form-fields";
import { ImageUploader } from "@/components/shared/image-uploader";
import {
  useDeleteImage,
  useUploadImage,
} from "@/features/image/client/use-images";

import {
  propertyFormSchema,
  propertyTypes,
  provinces,
  type PropertyFormValues,
} from "../schema";
import {
  useCreateProperty,
  useUpdateProperty,
} from "../client/use-properties";
import type { Property } from "../api/properties";

export function PropertyFormDialog({
  property,
  onClose,
}: {
  // Without a property the dialog adds a new one.
  property?: Property;
  onClose: () => void;
}) {
  const createProperty = useCreateProperty();
  const updateProperty = useUpdateProperty(property?.id ?? "");
  const isPending = createProperty.isPending || updateProperty.isPending;
  const form = useForm<PropertyFormValues>({
    resolver: zodResolver(propertyFormSchema),
    defaultValues: property
      ? { ...property, description: property.description ?? "" }
      : { name: "", address: "", phone: "", email: "", description: "" },
  });
  const [photo, setPhoto] = useState<File[]>([]);
  const uploadImage = useUploadImage();
  const deleteImage = useDeleteImage();

  function discardUpload() {
    const id = form.getValues("coverFileId");
    const saved = form.formState.defaultValues?.coverFileId;
    if (!id || id === saved) return;
    deleteImage.mutate(id);
    form.setValue("coverFileId", saved);
  }

  // Escape, the close button and Cancel all come through here.
  function close() {
    if (uploadImage.isPending) return;
    discardUpload();
    onClose();
  }

  function save(values: PropertyFormValues) {
    const options = {
      onSuccess: () => {
        toast.add({
          title: property ? "Changes saved" : `${values.name} added`,
          type: "success",
        });
        onClose();
      },
    };
    if (property) updateProperty.mutate(values, options);
    else createProperty.mutate(values, options);
  }

  function changePhoto(files: File[]) {
    discardUpload();
    setPhoto(files);
    if (!files[0]) return;
    uploadImage.mutate(files[0], {
      onSuccess: (row) => form.setValue("coverFileId", row.id),
      onError: (error) => {
        setPhoto([]);
        toast.add({ title: error.message, type: "error" });
      },
    });
  }

  return (
    <Dialog
      open
      disablePointerDismissal
      onOpenChange={(open) => !open && close()}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {property ? `Edit ${property.name}` : "Add property"}
          </DialogTitle>
          <DialogDescription>
            Rooms, prices and the website come next.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={form.handleSubmit(save)}
          noValidate
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-3">
            {property?.cover && photo.length === 0 && (
              <Image
                src={property.cover.url}
                alt={property.name}
                width={1200}
                height={400}
                className="aspect-3/1 w-full rounded-lg object-cover"
              />
            )}
            <ImageUploader
              files={photo}
              onChange={changePhoto}
              maxFiles={1}
              disabled={uploadImage.isPending}
            />
            {uploadImage.isPending && (
              <p
                role="status"
                className="flex items-center gap-2 text-sm text-muted-foreground"
              >
                <Spinner />
                Uploading
              </p>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <InputField
              control={form.control}
              name="name"
              label="Property name"
              placeholder="For example, Phewa View Hotel"
            />
            <SelectField
              control={form.control}
              name="type"
              label="Property type"
              options={propertyTypes}
            />
            <div className="sm:col-span-2">
              <TextareaField
                control={form.control}
                name="description"
                label="Description"
                description="Shown on your website. Up to 300 characters."
              />
            </div>
            <InputField
              control={form.control}
              name="address"
              label="Street and ward"
              placeholder="Street, municipality and ward"
            />
            <SelectField
              control={form.control}
              name="province"
              label="Province"
              options={provinces}
            />
            <InputField
              control={form.control}
              name="phone"
              label="Front desk phone"
              prefix="+977"
              type="tel"
              placeholder="61-465820"
            />
            <InputField
              control={form.control}
              name="email"
              label="Reservation email"
              type="email"
              placeholder="stay@yourhotel.com"
            />
          </div>
          <DialogFooter>
            <DialogClose
              render={
                <Button variant="outline" disabled={uploadImage.isPending} />
              }
            >
              Cancel
            </DialogClose>
            <Button type="submit" disabled={isPending || uploadImage.isPending}>
              {isPending ? "Saving" : property ? "Save changes" : "Save property"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
