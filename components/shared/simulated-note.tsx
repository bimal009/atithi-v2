import { FlaskConicalIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export function SimulatedNote({ name }: { name: string }) {
  return (
    <Alert className="border-dashed">
      <FlaskConicalIcon />
      <AlertTitle>Simulated {name} connection</AlertTitle>
      <AlertDescription>
        This screen uses sample data. No request is sent and nothing real changes.
      </AlertDescription>
    </Alert>
  )
}
