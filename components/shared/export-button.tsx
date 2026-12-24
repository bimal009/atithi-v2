"use client"

import { DownloadIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

export function ExportButton({
  file,
  rows,
  label = "Export CSV",
}: {
  file: string
  rows: Record<string, string | number>[]
  label?: string
}) {
  const download = () => {
    const lines = [Object.keys(rows[0]), ...rows.map(Object.values)].map((line) =>
      line.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")
    )
    const link = document.createElement("a")
    link.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }))
    link.download = `${file}.csv`
    link.click()
    URL.revokeObjectURL(link.href)
    toast.add({ title: `${file}.csv downloaded`, type: "success" })
  }

  return (
    <Button variant="outline" disabled={rows.length === 0} onClick={download}>
      <DownloadIcon />
      {label}
    </Button>
  )
}
