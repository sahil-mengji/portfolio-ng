"use client"
import Link from "next/link"
import { FolderStickers } from "@/components/bento/folder-stickers"
import { readableInkOn } from "@/lib/color-utils"
import { HomeBox } from "@/components/bento/HomeBox"
import { useThemeColorContext } from "@/components/theme-provider"

export function BentoNotchedBox() {
  const { palette, isOverridden } = useThemeColorContext()
  // themified folder: blue #72b6f7 when unset, universal brand when overridden
  const folderFill = isOverridden ? palette.brand : "#72b6f7"
  const folderOpacity = 1
  return (
    <HomeBox
      boxKey="notch"
      allowOverflow
      outerClassName="bento-notch h-full w-full overflow-visible"
      className="relative overflow-visible p-0"
    >
      {/* Layer: backdrop blur + white files behind notched folder */}
      <div className="vault-folder-art absolute inset-0 overflow-visible">
        {/* white files stack peeking from behind folder */}
        <div className="vault-paper absolute -top-2 right-8 bottom-10 left-5 rotate-[1.2deg] rounded-[18px] border border-black/[0.06] bg-white" />
        <div className="vault-paper absolute -top-1 right-10 bottom-12 left-8 -rotate-[0.8deg] rounded-[18px] border border-black/[0.04] bg-white/95" />
        {/* subtle file lines */}
        <div className="absolute top-10 right-16 left-12 h-1.5 rounded-full bg-black/[0.04]" />
        <div className="absolute top-14 right-20 left-12 h-1.5 rounded-full bg-black/[0.03]" />
        <svg
          viewBox="0 0 5042 2720"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 h-[112%] w-full overflow-visible"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            opacity={folderOpacity}
            d="M2253.12 365.705C2286.11 407.569 2336.48 432 2389.78 432H4868C4964.1 432 5042 509.902 5042 606V2546C5042 2642.1 4964.1 2720 4868 2720H174C77.9026 2720 0 2642.1 0 2546V174C0 77.9024 77.9025 0 174 0H1880.49C1933.79 0 1984.15 24.4314 2017.15 66.2953L2253.12 365.705Z"
            fill={folderFill}
          />
        </svg>
      </div>

      <FolderStickers />

      <Link
        href="/vault"
        aria-label="Open the vault"
        className="absolute inset-0 z-30 rounded-[24px] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current"
      />

      {/* Content – positioned over shape, allowed to overflow */}
      <div
        className="relative z-10 flex h-full flex-col justify-between p-6"
        style={{ color: readableInkOn(folderFill) }}
      >
        <div className="flex items-start justify-between">
          <span className="rounded-full bg-white/20 px-3 py-1 font-mono text-xs tracking-widest">
            THE VAULT
          </span>
          <span className="rounded-full bg-black/10 px-2 py-1 text-xs underline-offset-2 group-hover:underline">
            open vault ↗
          </span>
        </div>
        <div>
          <h3 className="text-2xl leading-tight font-semibold">
            My internet vault
          </h3>
          <p className="mt-1 max-w-[32ch] text-sm">
            Readlists, cool websites, roadmaps & tools. The good stuff, saved
            for later.
          </p>
        </div>
        {/* Example overflow element protruding top-right outside grid */}
      </div>
    </HomeBox>
  )
}
export default BentoNotchedBox
