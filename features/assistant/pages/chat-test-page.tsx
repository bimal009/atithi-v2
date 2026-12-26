"use client"

import { useRef, useState } from "react"
import { RotateCcwIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { ChatIntent } from "@/lib/core/types"

import { ChatWindow, type ChatWindowHandle } from "../components/chat-window"

// What a guest might type, in English, Nepali and Romanized Nepali.
const samples: Partial<Record<ChatIntent, string[]>> = {
  greeting: ["Namaste", "नमस्ते"],
  check_availability: ["Do you have a double room tomorrow?", "भोलिको लागि कोठा खाली छ?"],
  check_price: ["How much is a room for two nights?", "kotha ko rate kati ho?"],
  book_room: ["I want to book a room for 2 adults", "malai euta kotha book garnu cha"],
  view_booking: ["Can you show my booking?"],
  cancel_booking: ["I need to cancel my booking"],
  venue_booking: ["Do you have a hall for 80 people?"],
  hotel_info: ["When is check-in?", "Is parking free?"],
  talk_to_human: ["Can I talk to someone at the desk?"],
  unknown: ["asdf qwerty"],
}

export function ChatTestPage() {
  const chat = useRef<ChatWindowHandle>(null)
  // A new key starts an empty chat.
  const [session, setSession] = useState(0)

  return (
    <div className="panel m-3 flex h-[calc(100svh-5.75rem)] flex-col overflow-hidden md:flex-row">
      <aside className="flex max-h-[35%] shrink-0 flex-col border-b md:max-h-none md:w-80 md:border-r md:border-b-0">
        <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
          <div>
            <h1 className="font-semibold">Chat test</h1>
            <p className="text-xs text-muted-foreground">Replies are samples for now.</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setSession((value) => value + 1)}>
            <RotateCcwIcon />
            Clear
          </Button>
        </div>
        <div className="flex flex-col gap-4 overflow-y-auto p-4">
          {Object.entries(samples).map(([intent, texts]) => (
            <section key={intent}>
              <h2 className="mb-1.5 text-xs font-medium text-muted-foreground">{intent.replaceAll("_", " ")}</h2>
              <div className="flex flex-col items-start gap-1.5">
                {texts.map((text) => (
                  <Button
                    key={text}
                    variant="outline"
                    size="sm"
                    className="h-auto py-1.5 text-left whitespace-normal"
                    onClick={() => chat.current?.send(text)}
                  >
                    {text}
                  </Button>
                ))}
              </div>
            </section>
          ))}
        </div>
      </aside>
      <div className="flex min-h-0 flex-1 justify-center">
        <ChatWindow
          key={session}
          ref={chat}
          name="Booking assistant"
          className="h-full max-w-2xl bg-transparent"
        />
      </div>
    </div>
  )
}
