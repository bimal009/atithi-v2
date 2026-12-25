import { eq } from "drizzle-orm";

import { db } from "@/lib/db/db";
import { file } from "@/lib/db/schema";
import { imagekit } from "@/lib/imagekit";

export async function removeUnusedImage(image: typeof file.$inferSelect) {
  const used =
    (await db.query.property.findFirst({
      where: { coverFileId: image.id },
    })) ??
    (await db.query.roomTypeImage.findFirst({ where: { fileId: image.id } })) ??
    (await db.query.venueImage.findFirst({ where: { fileId: image.id } }));
  if (used) return;
  try {
    await imagekit.files.delete(image.fileId);
    await db.delete(file).where(eq(file.id, image.id));
  } catch (error) {
    console.error("Could not delete the old image", error);
  }
}
