"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Building2Icon, SearchIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Kbd } from "@/components/ui/kbd"
import { TwoLine } from "@/components/shared/two-line"

import { useSearchIndex } from "../client/use-search"

export function CommandMenu() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const { data: results = [], isPending } = useSearchIndex(open)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen((value) => !value)
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  const goTo = (href: string) => {
    setOpen(false)
    router.push(href)
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        aria-label="Search"
        className="px-3 font-normal text-muted-foreground md:w-72 md:justify-start"
        onClick={() => setOpen(true)}
      >
        <SearchIcon />
        <span className="hidden flex-1 text-left md:inline">Find a property</span>
        <Kbd className="hidden md:inline-flex">Ctrl K</Kbd>
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Search"
        description="Find a property"
        className="sm:max-w-xl"
      >
        <Command
          filter={(value, search) =>
            value.toLowerCase().includes(search.toLowerCase()) ? 1 : 0
          }
        >
          <CommandInput placeholder="Property name" />
          <CommandList>
            <CommandEmpty>{isPending ? "Loading" : "Nothing found."}</CommandEmpty>
            <CommandGroup heading="Properties">
              {results.map((result) => (
                <CommandItem
                  key={result.id}
                  value={`${result.title} ${result.id}`}
                  onSelect={() => goTo(result.href)}
                >
                  <Building2Icon />
                  <TwoLine title={result.title} description={result.description} />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  )
}
