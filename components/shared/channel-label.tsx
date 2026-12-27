import Image from "next/image"
import { GlobeIcon, MailIcon } from "lucide-react"

import { CHANNELS, type Channel } from "@/lib/constants"

export function ChannelIcon({
  channel,
  size = 16,
}: {
  channel: Channel
  size?: number
}) {
  const { icon, name } = CHANNELS[channel]
  if (!icon) {
    const Icon = channel === "gmail" ? MailIcon : GlobeIcon
    return (
      <Icon
        style={{ width: size, height: size }}
        className="shrink-0 text-primary"
        aria-label={name}
      />
    )
  }
  return (
    <Image
      src={icon}
      alt={name}
      width={size}
      height={size}
      className="shrink-0"
    />
  )
}

export function ChannelLabel({ channel }: { channel: Channel }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span aria-hidden="true">
        <ChannelIcon channel={channel} />
      </span>
      {CHANNELS[channel].name}
    </span>
  )
}
