"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowUpDownIcon, LayersIcon } from "lucide-react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { InputField } from "@/components/shared/form-fields";

import type { Floor } from "../api/floor";
import { useSaveFloor } from "../client/use-floor";
import { createFloorSchema, type CreateFloor } from "../schema";

export function FloorFormDialog({
  propertyId,
  floor,
  onClose,
}: {
  propertyId: string;
  // Without a floor the form adds a new one.
  floor?: Floor;
  onClose: () => void;
}) {
  const saveFloor = useSaveFloor(propertyId);
  const form = useForm<CreateFloor>({
    resolver: zodResolver(createFloorSchema),
    defaultValues: { name: floor?.name ?? "", level: floor?.level ?? NaN },
  });

  function save(values: CreateFloor) {
    saveFloor.mutate(
      { floorId: floor?.id, values },
      {
        onSuccess: () => {
          toast.add({ title: `${values.name} saved`, type: "success" });
          onClose();
        },
        onError: (error) => {
          toast.add({ title: error.message, type: "error" });
        },
      },
    );
  }

  return (
    <Dialog open disablePointerDismissal onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{floor ? `Edit ${floor.name}` : "Add floor"}</DialogTitle>
          <DialogDescription>Level 0 is the ground floor.</DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(save)} noValidate className="flex flex-col gap-3">
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_8rem]">
            <InputField
              control={form.control}
              name="name"
              label="Floor name"
              icon={<LayersIcon />}
              placeholder="Ground floor"
              autoComplete="off"
            />
            <InputField
              control={form.control}
              name="level"
              label="Level"
              type="number"
              icon={<ArrowUpDownIcon />}
              placeholder="0"
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saveFloor.isPending}>
              {saveFloor.isPending && <Spinner />}
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
