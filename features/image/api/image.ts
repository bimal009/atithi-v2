import { upload } from "@imagekit/next";

import { api } from "@/lib/api/client";

export async function uploadImage(image: File) {
  const authRes = await api.image.auth.$get();
  const auth = await authRes.json();
  if (!auth.success) throw new Error(auth.message);

  const uploaded = await upload({
    ...auth.data,
    file: image,
    fileName: image.name,
  });

  const res = await api.image.$post({ json: { fileId: uploaded.fileId! } });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function deleteImage(id: string) {
  const res = await api.image[":id"].$delete({ param: { id } });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}
