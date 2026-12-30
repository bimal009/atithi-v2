"use client"

import { useState } from "react"
import { CalendarIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"

const field = "h-11 w-full rounded-xl border-foreground/15 bg-background/80 text-sm text-foreground"
const show = (date: Date) => date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })

function DateField({
  label,
  value,
  from,
  theme,
  onChange,
}: {
  label: string
  value?: Date
  // The first day that can be picked.
  from: Date
  theme: React.CSSProperties
  onChange: (date: Date) => void
}) {
  const [open, setOpen] = useState(false)

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium">{label}</span>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={<Button type="button" variant="outline" aria-label={`${label}: ${value ? show(value) : "pick a date"}`} />}
          className={cn(field, "justify-between px-3 font-normal")}
        >
          {value ? show(value) : <span className="text-foreground/75">Pick a date</span>}
          <CalendarIcon />
        </PopoverTrigger>
        {/* It opens outside the site's own element, so the hotel's colours are passed along. */}
        <PopoverContent style={theme} align="start" className="w-auto p-2">
          <Calendar
            mode="single"
            required
            selected={value}
            defaultMonth={value ?? from}
            disabled={{ before: from }}
            onSelect={(date: Date) => {
              onChange(date)
              setOpen(false)
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}

// There is no online booking yet, so the dates go to the hotel as a WhatsApp message or an email.
export function BookingRequest({
  property,
  rooms,
  button,
  today,
  theme,
  stacked = false,
}: {
  property: { name: string; whatsapp: string; email: string }
  rooms: string[]
  button: string
  today: string
  theme: React.CSSProperties
  // One field under another, for the narrow card.
  stacked?: boolean
}) {
  const first = new Date(`${today}T00:00`)
  const nextDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1)
  const [checkIn, setCheckIn] = useState<Date>()
  const [checkOut, setCheckOut] = useState<Date>()
  const [room, setRoom] = useState("Any room")
  const [missing, setMissing] = useState(false)

  function send(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!checkIn || !checkOut) return setMissing(true)
    const by = (event.nativeEvent.submitter as HTMLButtonElement | null)?.value
    const guests = new FormData(event.currentTarget).get("guests")
    const message = `Hello ${property.name}, I would like to book ${room === "Any room" ? "a room" : room} from ${show(checkIn)} to ${show(checkOut)} for ${guests} guest(s).`
    if (by === "email") {
      window.location.href = `mailto:${property.email}?subject=${encodeURIComponent("Booking request")}&body=${encodeURIComponent(message)}`
    } else {
      window.open(`${property.whatsapp}?text=${encodeURIComponent(message)}`, "_blank", "noopener")
    }
  }

  return (
    <form onSubmit={send} className="text-left">
      <div className={cn("grid gap-3", !stacked && "grid-cols-2 @4xl:grid-cols-4")}>
        <DateField
          label="Check-in"
          value={checkIn}
          from={first}
          theme={theme}
          onChange={(date) => {
            setCheckIn(date)
            if (checkOut && checkOut <= date) setCheckOut(undefined)
          }}
        />
        <DateField label="Check-out" value={checkOut} from={nextDay(checkIn ?? first)} theme={theme} onChange={setCheckOut} />
        <label className="flex flex-col gap-1.5 text-xs font-medium">
          Guests
          <Input type="number" name="guests" min={1} max={50} defaultValue={2} required className={field} />
        </label>
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium">Room</span>
          <Select value={room} onValueChange={(value) => setRoom(value as string)}>
            <SelectTrigger aria-label="Room" className={cn(field, "data-[size=default]:h-11")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent style={theme} alignItemWithTrigger={false}>
              {["Any room", ...rooms].map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      {missing && (!checkIn || !checkOut) && (
        <p role="alert" className="mt-3 text-sm font-medium">
          Pick your check-in and check-out dates.
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-3">
        <Button type="submit" value="whatsapp" className="h-11 flex-1 rounded-full px-6">
          {button} on WhatsApp
        </Button>
        {property.email && (
          <Button type="submit" value="email" variant="outline" className="h-11 rounded-full border-foreground/20 bg-transparent px-6">
            Email instead
          </Button>
        )}
      </div>
    </form>
  )
}
