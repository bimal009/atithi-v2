import Image from "next/image"

export function Logo({ light }: { light?: boolean }) {
  return (
    <Image
      src={light ? "/logo-light.svg" : "/logo.svg"}
      alt="Hi Atithi"
      width={86}
      height={28}
      priority
    />
  )
}

export function LogoMark() {
  return <Image src="/logo-mark.svg" alt="Hi Atithi" width={28} height={28} />
}
