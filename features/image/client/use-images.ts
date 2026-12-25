import { useMutation } from "@tanstack/react-query";

import { deleteImage, uploadImage } from "../api/image";

export function useUploadImage() {
  return useMutation({ mutationFn: uploadImage });
}

export function useDeleteImage() {
  return useMutation({ mutationFn: deleteImage, meta: { quiet: true } });
}
