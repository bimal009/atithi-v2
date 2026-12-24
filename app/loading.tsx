import { Spinner } from "@/components/ui/spinner"

export default function Loading() {
  return (
    <div className="flex min-h-[60svh] flex-1 items-center justify-center">
      <Spinner className="size-6 text-primary" />
    </div>
  )
}
