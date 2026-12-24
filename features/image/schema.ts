import { z } from "zod";

export const saveImageSchema = z.object({
  fileId: z.string().regex(/^[a-zA-Z0-9]+$/, "Invalid file id"),
});
