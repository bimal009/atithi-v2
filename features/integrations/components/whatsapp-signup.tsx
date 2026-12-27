"use client"

import Script from "next/script"
import { zodResolver } from "@hookform/resolvers/zod"
import { KeyRoundIcon } from "lucide-react"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { InputField } from "@/components/shared/form-fields"

import { useConnectWhatsapp } from "../client/use-integrations"
import { whatsappPinSchema, type WhatsappPin } from "../schema"

// The two calls used from Meta's own script.
type FacebookSdk = {
  init: (options: { appId: string; version: string }) => void
  login: (
    callback: (response: { authResponse?: { code?: string } | null }) => void,
    options: { config_id: string; response_type: "code"; override_default_response_type: true }
  ) => void
}

declare global {
  interface Window {
    FB?: FacebookSdk
  }
}

export function WhatsappSignup({ propertyId }: { propertyId: string }) {
  const connect = useConnectWhatsapp(propertyId)
  const form = useForm<WhatsappPin>({ resolver: zodResolver(whatsappPinSchema), defaultValues: { pin: "" } })

  const onSubmit = form.handleSubmit(({ pin }) => {
    if (!window.FB) {
      form.setError("pin", { message: "Facebook did not load. Turn off your ad blocker and reload the page." })
      return
    }
    window.FB.login(
      ({ authResponse }) => {
        if (authResponse?.code) connect.mutate({ code: authResponse.code, pin })
      },
      {
        config_id: process.env.NEXT_PUBLIC_WHATSAPP_CONFIGURATION_ID!,
        response_type: "code",
        override_default_response_type: true,
      }
    )
  })

  return (
    <form onSubmit={onSubmit} noValidate className="flex max-w-sm flex-col gap-4">
      <Script
        src="https://connect.facebook.net/en_US/sdk.js"
        onReady={() =>
          window.FB?.init({
            appId: process.env.NEXT_PUBLIC_META_APP_ID!,
            version: process.env.NEXT_PUBLIC_GRAPH_VERSION!,
          })
        }
      />
      <InputField
        control={form.control}
        name="pin"
        icon={<KeyRoundIcon />}
        placeholder="6 digits"
        label="PIN for this number"
        description="Choose one and keep it. If the number already has two-step verification, enter that PIN."
      />
      <Button type="submit" className="self-start" disabled={connect.isPending}>
        {connect.isPending ? "Connecting" : "Connect WhatsApp"}
      </Button>
    </form>
  )
}
