import { z } from "zod";

// Vercel refuses requests over 4.5MB. Voice files are converted, so any phone format works.
const MB = 1024 * 1024;

export const imageUploadSchema = z.object({
  file: z
    .file()
    .max(4 * MB, "Keep the image under 4MB")
    .mime(["image/jpeg", "image/png", "image/webp"], "Use a JPG, PNG or WebP image"),
});

export const audioUploadSchema = z.object({
  file: z
    .file()
    .max(4 * MB, "Keep the recording under 4MB")
    .mime(
      ["audio/mpeg", "audio/mp4", "audio/aac", "audio/ogg", "audio/wav", "audio/x-wav", "audio/webm", "audio/x-m4a"],
      "Use an audio recording",
    ),
});
