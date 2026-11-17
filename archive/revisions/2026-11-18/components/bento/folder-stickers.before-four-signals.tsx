"use client"
import { useId } from "react"
import { StickerGraphic } from "@/components/stickers/sticker-graphic"

export function FolderStickers() {
  const clipId = `vault-stickers-${useId().replace(/:/g, "")}`
  return (
    <div
      aria-hidden
      className="folder-stickers pointer-events-none absolute inset-0 z-20"
      style={{ "--vault-clip": `url(#${clipId})` } as React.CSSProperties}
    >
      <svg width="0" height="0" className="absolute">
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path
              transform="matrix(0.000198334 0 0 0.000411765 0 -0.12)"
              d="M2253.12 365.705C2286.11 407.569 2336.48 432 2389.78 432H4868C4964.1 432 5042 509.902 5042 606V2546C5042 2642.1 4964.1 2720 4868 2720H174C77.9026 2720 0 2642.1 0 2546V174C0 77.9024 77.9025 0 174 0H1880.49C1933.79 0 1984.15 24.4314 2017.15 66.2953L2253.12 365.705Z"
            />
          </clipPath>
        </defs>
      </svg>
      <div className="vault-sticker-clip absolute inset-0">
        <StickerGraphic
          id="rabbit-holes"
          className="vault-sticker vault-sticker-one"
        />
        <StickerGraphic
          id="wild-web"
          className="vault-sticker vault-sticker-two"
        />
        <StickerGraphic
          id="internet-gems"
          className="vault-sticker vault-sticker-three"
        />
        <StickerGraphic
          id="sm-studio"
          className="vault-sticker vault-sticker-four"
        />
        <StickerGraphic
          id="click-here"
          className="vault-sticker vault-sticker-extra vault-sticker-five"
        />
        <StickerGraphic
          id="good-eye"
          className="vault-sticker vault-sticker-extra vault-sticker-six"
        />
        <StickerGraphic
          id="tiny-planet"
          className="vault-sticker vault-sticker-extra vault-sticker-seven"
        />
      </div>
    </div>
  )
}
