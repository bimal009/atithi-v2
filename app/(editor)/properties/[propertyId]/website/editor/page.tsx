import type { Metadata } from "next"

import { EditorPage } from "@/features/website/pages/editor-page"

export const metadata: Metadata = { title: "Website editor" }

export default function Page() {
  return <EditorPage />
}
