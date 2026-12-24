"use client";

import Image from "next/image";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  Building2Icon,
  HotelIcon,
  MailIcon,
  MapIcon,
  MapPinIcon,
  PhoneIcon,
  TextIcon,
} from "lucide-react";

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
import { ScrollArea } from "@/components/ui/scroll-area";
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
      <DialogContent className="flex max-h-[90dvh] flex-col sm:max-w-lg">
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
          className="flex min-h-0 flex-col gap-4"
        >
          <ScrollArea className="-mx-4 flex min-h-0 flex-col *:data-[slot=scroll-area-viewport]:min-h-0">
            <div className="flex flex-col gap-4 px-4 py-1">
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
                  icon={<Building2Icon />}
                  label="Property name"
                  placeholder="For example, Phewa View Hotel"
                />
                <SelectField
                  control={form.control}
                  name="type"
                  icon={<HotelIcon />}
                  label="Property type"
                  options={propertyTypes}
                />
                <div className="sm:col-span-2">
                  <TextareaField
                    control={form.control}
                    name="description"
                    icon={<TextIcon />}
                    placeholder="A quiet lakeside hotel, five minutes from the bus park."
                    label="Description"
                    description="Shown on your website. Up to 300 characters."
                  />
                </div>
                <InputField
                  control={form.control}
                  name="address"
                  icon={<MapPinIcon />}
                  label="Street and ward"
                  placeholder="Street, municipality and ward"
                />
                <SelectField
                  control={form.control}
                  name="province"
                  icon={<MapIcon />}
                  placeholder="Choose a province"
                  label="Province"
                  options={provinces}
                />
                <InputField
                  control={form.control}
                  name="phone"
                  icon={<PhoneIcon />}
                  label="Front desk phone"
                  prefix="+977"
                  type="tel"
                  placeholder="61-465820"
                />
                <InputField
                  control={form.control}
                  name="email"
                  icon={<MailIcon />}
                  label="Reservation email"
                  type="email"
                  placeholder="stay@yourhotel.com"
                />
              </div>
            </div>
          </ScrollArea>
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
