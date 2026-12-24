import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";

import { saveImageSchema } from "@/features/image/schema";
import {
  requireAuth,
  requireOrganization,
  type OrganizationVariables,
} from "@/lib/api/middleware";
import {
  conflict,
  created,
  fail,
  forbidden,
  notFound,
  ok,
} from "@/lib/api/response";
import { MAX_IMAGE_MB } from "@/lib/constants";
import { db } from "@/lib/db/db";
import { file } from "@/lib/db/schema";
import { imagekit } from "@/lib/imagekit";

const folderOf = (organizationId: string) => `/atithi/${organizationId}`;

export const imageRoutes = new Hono<{ Variables: OrganizationVariables }>()
  .use(requireAuth, requireOrganization)
  .get("/auth", async (c) => {
    return ok(c, {
      ...imagekit.helper.getAuthenticationParameters(),
      publicKey: process.env.IMAGEKIT_PUBLIC_KEY!,
      folder: folderOf(c.get("organization").id),
    });
  })
  .post(
    "/",
    zValidator("json", saveImageSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const uploaded = await imagekit.files
        .get(c.req.valid("json").fileId)
        .catch(() => null);
      if (!uploaded?.filePath) return notFound(c, "Upload not found.");

      const { id: organizationId } = c.get("organization");
      if (!uploaded.filePath.startsWith(`${folderOf(organizationId)}/`)) {
        return forbidden(c);
      }
      if (uploaded.size! > MAX_IMAGE_MB * 1024 * 1024) {
        await imagekit.files.delete(uploaded.fileId!);
        return fail(c, 400, "too_large", `Keep the image under ${MAX_IMAGE_MB}MB.`);
      }

      const [row] = await db
        .insert(file)
        .values({
          organizationId,
          fileId: uploaded.fileId!,
          name: uploaded.name!,
          url: uploaded.url!,
          filePath: uploaded.filePath,
          size: uploaded.size!,
          width: uploaded.width,
          height: uploaded.height,
        })
        .returning();
      return created(c, row);
    },
  )
  .delete("/:id", async (c) => {
    const found = await db.query.file.findFirst({
      where: {
        id: c.req.param("id"),
        organizationId: c.get("organization").id,
      },
    });
    if (!found) return notFound(c, "Photo not found.");

    const used = await db.query.property.findFirst({
      where: { coverFileId: found.id },
    });
    if (used) return conflict(c, "That photo is a property cover.");

    await imagekit.files.delete(found.fileId);
    await db.delete(file).where(eq(file.id, found.id));
    return ok(c, found.id);
  });
