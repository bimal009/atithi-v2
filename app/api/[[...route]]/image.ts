import ImageKit from "@imagekit/nodejs";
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
  forbidden,
  notFound,
  ok,
} from "@/lib/api/response";
import { db } from "@/lib/db/db";
import { file } from "@/lib/db/schema";

const folderOf = (organizationId: string) => `/atithi/${organizationId}`;

const imagekit = new ImageKit({
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
});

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
