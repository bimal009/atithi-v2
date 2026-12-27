"use client";

import Image from "next/image";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  BabyIcon,
  BanknoteIcon,
  BedDoubleIcon,
  BedIcon,
  HashIcon,
  RulerIcon,
  SearchIcon,
  TextIcon,
  UserIcon,
  UserPlusIcon,
  UsersIcon,
  XIcon,
} from "lucide-react";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Field,
  FieldError,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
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
import { useRatePlans } from "@/features/rates/client/use-rates";
import { ROOM_AMENITIES } from "@/lib/amenities";
import { MAX_ROOM_IMAGES } from "@/lib/constants";

import type { RoomType } from "../api/room-type";
import {
  useCreateRoomType,
  useUpdateRoomType,
} from "../client/use-room-type";
import {
  amenities,
  bedTypes,
  roomTypeFormSchema,
  type RoomTypeFormValues,
} from "../schema";

export function RoomTypeFormDialog({
  propertyId,
  roomType,
  onClose,
}: {
  propertyId: string;
  // Without a room type the form adds a new one.
  roomType?: RoomType;
  onClose: () => void;
}) {
  const createRoomType = useCreateRoomType(propertyId);
  const updateRoomType = useUpdateRoomType(roomType?.id ?? "");
  const isPending = createRoomType.isPending || updateRoomType.isPending;
  const form = useForm<RoomTypeFormValues>({
    resolver: zodResolver(roomTypeFormSchema),
    defaultValues: roomType
      ? { ...roomType, description: roomType.description ?? "", imageIds: [] }
      : {
          name: "",
          code: "",
          description: "",
          adults: 2,
          maxGuests: 2,
          maxChildren: 0,
          extraAdultPrice: 0,
          childPrice: 0,
          amenities: ["Free Wi-Fi"],
          imageIds: [],
          ratePlans: [],
        },
  });
  // Saved photos stay until Save, new ones are uploaded as soon as they are picked.
  const [saved, setSaved] = useState(roomType?.images ?? []);
  const [photos, setPhotos] = useState<File[]>([]);
  const [uploads, setUploads] = useState<{ file: File; id: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState("");
  const { data: plans } = useRatePlans(propertyId);
  const uploadImage = useUploadImage();
  const deleteImage = useDeleteImage();

  function cancel() {
    for (const upload of uploads) deleteImage.mutate(upload.id);
    onClose();
  }

  async function changePhotos(files: File[]) {
    const removed = uploads.filter((upload) => !files.includes(upload.file));
    for (const upload of removed) deleteImage.mutate(upload.id);
    const added = files.filter((file) => !photos.includes(file));
    setPhotos(files);
    setUploads((current) =>
      current.filter((upload) => files.includes(upload.file)),
    );
    if (added.length === 0) return;

    setUploading(true);
    for (const file of added) {
      try {
        const { id } = await uploadImage.mutateAsync(file);
        setUploads((current) => [...current, { file, id }]);
      } catch {
        setPhotos((current) => current.filter((item) => item !== file));
      }
    }
    setUploading(false);
  }

  function save(values: RoomTypeFormValues) {
    const imageIds = [
      ...saved.map((image) => image.fileId),
      ...photos.flatMap(
        (file) => uploads.find((upload) => upload.file === file)?.id ?? [],
      ),
    ];
    const data = { ...values, imageIds };
    const options = {
      onSuccess: () => {
        toast.add({ title: `${values.name} saved`, type: "success" });
        onClose();
      },
    };
    if (roomType) updateRoomType.mutate(data, options);
    else createRoomType.mutate(data, options);
  }

  return (
    <Dialog
      open
      disablePointerDismissal
      onOpenChange={(open) => !open && !uploading && cancel()}
    >
      <DialogContent className="flex max-h-[90dvh] flex-col sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {roomType ? `Edit ${roomType.name}` : "Add room type"}
          </DialogTitle>
          <DialogDescription>
            Prices here are the starting point for every rate plan.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={form.handleSubmit(save)}
          noValidate
          className="flex min-h-0 flex-col gap-4"
        >
          <ScrollArea className="-mx-4 flex min-h-0 flex-col *:data-[slot=scroll-area-viewport]:min-h-0">
            <div className="flex flex-col gap-3 px-4 py-1">
              {saved.length > 0 && (
                <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {saved.map((image) => (
                    <li key={image.fileId} className="relative">
                      <Image
                        src={image.file.url}
                        alt={image.file.name}
                        width={320}
                        height={320}
                        className="aspect-square w-full rounded-lg border object-cover"
                      />
                      <Button
                        type="button"
                        variant="secondary"
                        size="icon-xs"
                        className="absolute top-2 right-2 rounded-full"
                        aria-label={`Remove ${image.file.name}`}
                        onClick={() =>
                          setSaved(
                            saved.filter((item) => item.fileId !== image.fileId),
                          )
                        }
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
                maxFiles={MAX_ROOM_IMAGES - saved.length}
                disabled={uploading}
              />
              {uploading && (
                <p
                  role="status"
                  className="flex items-center gap-2 text-sm text-muted-foreground"
                >
                  <Spinner />
                  Uploading
                </p>
              )}
              <div className="grid items-start gap-3 sm:grid-cols-[minmax(0,1fr)_10rem]">
                <InputField
                  control={form.control}
                  name="name"
                  label="Name guests see"
                  icon={<BedDoubleIcon />}
                  placeholder="Deluxe Lake View"
                />
                <InputField
                  control={form.control}
                  name="code"
                  label="Short code"
                  icon={<HashIcon />}
                  placeholder="DLX"
                />
              </div>
              <TextareaField
                control={form.control}
                name="description"
                label="Description"
                icon={<TextIcon />}
                rows={2}
                placeholder="Corner rooms on the second floor with a balcony facing the lake."
              />
              <div className="grid items-start gap-3 sm:grid-cols-2">
                <SelectField
                  control={form.control}
                  name="bed"
                  label="Bed"
                  icon={<BedIcon />}
                  placeholder="Choose a bed"
                  options={bedTypes}
                />
                <InputField
                  control={form.control}
                  name="sizeSqM"
                  label="Room size"
                  icon={<RulerIcon />}
                  placeholder="28"
                  type="number"
                  suffix="sq m"
                />
              </div>
              <div className="grid items-start gap-3 sm:grid-cols-3">
                <InputField
                  control={form.control}
                  name="adults"
                  label="Adults in price"
                  icon={<UserIcon />}
                  placeholder="2"
                  type="number"
                />
                <InputField
                  control={form.control}
                  name="maxChildren"
                  label="Max children"
                  icon={<BabyIcon />}
                  placeholder="1"
                  type="number"
                />
                <InputField
                  control={form.control}
                  name="maxGuests"
                  label="Maximum guests"
                  icon={<UsersIcon />}
                  placeholder="3"
                  type="number"
                />
              </div>
              <h3 className="text-sm font-semibold">Price per night, before tax</h3>
              <div className="grid items-start gap-3 sm:grid-cols-3">
                <InputField
                  control={form.control}
                  name="basePrice"
                  label="Price per night"
                  icon={<BanknoteIcon />}
                  placeholder="6500"
                  type="number"
                  prefix="NPR"
                />
                <InputField
                  control={form.control}
                  name="extraAdultPrice"
                  label="Extra adult"
                  icon={<UserPlusIcon />}
                  placeholder="1500"
                  type="number"
                  prefix="NPR"
                />
                <InputField
                  control={form.control}
                  name="childPrice"
                  label="Child, 5 to 11"
                  icon={<BabyIcon />}
                  placeholder="800"
                  type="number"
                  prefix="NPR"
                />
              </div>
              <Controller
                control={form.control}
                name="ratePlans"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldTitle>Rate plans</FieldTitle>
                    <p className="text-sm text-muted-foreground">
                      Leave the box empty to use the plan&apos;s extra per night.
                      A number here replaces it for this room type.
                    </p>
                    {plans?.length === 0 && (
                      <p className="text-sm text-muted-foreground">
                        No rate plans yet. Add them on the Rate plans page.
                      </p>
                    )}
                    <ul className="flex flex-col gap-2">
                      {plans?.map((plan) => {
                        const chosen = field.value.find((item) => item.ratePlanId === plan.id);
                        return (
                          <li key={plan.id} className="flex flex-col gap-2">
                            <div className="flex items-center gap-3">
                              <Checkbox
                                id={`plan-${plan.id}`}
                                checked={!!chosen}
                                onCheckedChange={(checked) =>
                                  field.onChange(
                                    checked
                                      ? [...field.value, { ratePlanId: plan.id, extraPerNight: null }]
                                      : field.value.filter((item) => item.ratePlanId !== plan.id),
                                  )
                                }
                              />
                              <FieldLabel htmlFor={`plan-${plan.id}`} className="flex-1">
                                {plan.name}
                              </FieldLabel>
                            </div>
                            <Input
                              type="number"
                                                            placeholder="Extra per night in NPR (optional)"
                              aria-label={`Extra per night on ${plan.name}`}
                              disabled={!chosen}
                              value={chosen?.extraPerNight ?? ""}
                              onChange={(event) =>
                                field.onChange(
                                  field.value.map((item) =>
                                    item.ratePlanId === plan.id
                                      ? { ...item, extraPerNight: event.target.value ? Number(event.target.value) : null }
                                      : item,
                                  ),
                                )
                              }
                            />
                          </li>
                        );
                      })}
                    </ul>
                    <FieldError className="text-sm" errors={[fieldState.error]} />
                  </Field>
                )}
              />
              <h3 className="text-sm font-semibold">Amenities</h3>
              <Controller
                control={form.control}
                name="amenities"
                render={({ field }) => {
                  const shown = amenities.filter((amenity) =>
                    amenity.toLowerCase().includes(search.trim().toLowerCase()),
                  );
                  return (
                    <>
                      <div className="flex items-center gap-3">
                        <InputGroup className="bg-card flex-1">
                          <InputGroupAddon>
                            <SearchIcon />
                          </InputGroupAddon>
                          <InputGroupInput
                            type="search"
                            aria-label="Search amenities"
                            placeholder="Search amenities"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === "Enter") event.preventDefault();
                            }}
                          />
                        </InputGroup>
                        <p className="text-sm text-muted-foreground tabular-nums">
                          {field.value.length} selected
                        </p>
                      </div>
                      {shown.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                          No amenity matches &quot;{search}&quot;.
                        </p>
                      ) : (
                        <ScrollArea className="h-56">
                          <div className="grid gap-1.5 pr-3 sm:grid-cols-2">
                            {shown.map((amenity) => {
                              const Icon = ROOM_AMENITIES[amenity];
                              return (
                                <FieldLabel key={amenity} htmlFor={amenity}>
                                  <Field orientation="horizontal" className="py-1.5!">
                                    <Icon className="size-4 shrink-0 text-muted-foreground" />
                                    <span className="flex-1 font-normal">{amenity}</span>
                                    <Checkbox
                                      id={amenity}
                                      checked={field.value.includes(amenity)}
                                      onCheckedChange={(checked) =>
                                        field.onChange(
                                          checked
                                            ? [...field.value, amenity]
                                            : field.value.filter((item) => item !== amenity),
                                        )
                                      }
                                    />
                                  </Field>
                                </FieldLabel>
                              );
                            })}
                          </div>
                        </ScrollArea>
                      )}
                    </>
                  );
                }}
              />
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={uploading}
              onClick={cancel}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || uploading}>
              {isPending && <Spinner />}
              {isPending ? "Saving" : "Save room type"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
