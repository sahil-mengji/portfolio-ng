import Image from "next/image"
import type { CSSProperties } from "react"
import { STICKERS, type StickerId } from "./sticker-registry"
export { STICKERS, type StickerId } from "./sticker-registry"

/** Each design is an independently cached SVG, with lettering converted to paths. */
export function StickerGraphic({
  id,
  className,
  style,
}: {
  id: StickerId
  className?: string
  style?: CSSProperties
}) {
  const entry = STICKERS.find((sticker) => sticker[0] === id)!
  return (
    <Image
      src={`/stickers/${id}.svg`}
      width={300}
      height={220}
      unoptimized
      alt={entry[1]}
      className={`h-auto ${className ?? ""}`}
      style={style}
    />
  )
}
