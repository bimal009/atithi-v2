"use client";

import { useState } from "react";
import { UploadIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { MAX_IMAGE_MB } from "@/lib/constants";
import { cn } from "@/lib/utils";

const TYPES = ["image/jpeg", "image/png", "image/webp"];

export function ImageUploader({
  files,
  onChange,
  maxFiles = 5,
  maxSize = MAX_IMAGE_MB,
  disabled,
  className,
}: {
  files: File[];
  onChange: (files: File[]) => void;
  maxFiles?: number;
  /** In MB. */
  maxSize?: number;
  disabled?: boolean;
  className?: string;
}) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const full = files.length >= maxFiles;

  function add(list: FileList) {
    const picked = Array.from(list);
    const valid = picked.filter(
      (file) => TYPES.includes(file.type) && file.size <= maxSize * 1024 * 1024,
    );
    const next = [...files, ...valid];

    if (valid.length < picked.length) {
      setError(`Only JPG, PNG or WEBP up to ${maxSize}MB.`);
    } else if (next.length > maxFiles) {
      setError(`You can add ${maxFiles} images at most.`);
    } else {
      setError("");
    }
    onChange(next.slice(0, maxFiles));
  }

  return (
    <div className={cn("@container flex flex-col gap-3", className)}>
      {!full && (
        <label
          className={cn(
            "flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed p-4 text-center transition-colors focus-within:border-ring hover:bg-muted/50",
            dragging && "border-primary bg-primary/10",
            disabled && "pointer-events-none opacity-50",
          )}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node)) {
              setDragging(false);
            }
          }}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            if (!disabled) add(event.dataTransfer.files);
          }}
        >
          <input
            type="file"
            multiple={maxFiles > 1}
            accept={TYPES.join(",")}
            disabled={disabled}
            className="sr-only"
            onChange={(event) => {
              if (event.target.files) add(event.target.files);
              event.target.value = "";
            }}
          />
          <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <UploadIcon className="size-5" />
          </span>
          <span>
            <span className="block text-sm font-medium">
              Choose images or drag and drop them here
            </span>
            <span className="mt-1 block text-xs text-muted-foreground">
              JPG, PNG or WEBP, up to {maxSize}MB each
            </span>
          </span>
        </label>
      )}

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {files.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 @sm:grid-cols-3 @lg:grid-cols-4">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${file.lastModified}-${index}`}
              className="relative aspect-square animate-in fade-in zoom-in-95"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt={file.name}
                className="size-full rounded-lg border object-cover"
                ref={(node) => {
                  if (!node) return;
                  const url = URL.createObjectURL(file);
                  node.src = url;
                  return () => URL.revokeObjectURL(url);
                }}
              />
              <Button
                type="button"
                variant="secondary"
                size="icon-xs"
                className="absolute top-2 right-2 rounded-full"
                disabled={disabled}
                aria-label={`Remove ${file.name}`}
                onClick={() => {
                  setError("");
                  onChange(files.filter((_, i) => i !== index));
                }}
              >
                <XIcon />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
