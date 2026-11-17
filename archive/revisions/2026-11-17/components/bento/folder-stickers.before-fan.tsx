"use client"

import { useId } from "react"
import { useThemeColorContext } from "@/components/theme-provider"
import { readableInkOn } from "@/lib/color-utils"

/** Paper edges and original artwork are vectors, so these stay sharp at every size. */
export function FolderStickers() {
  const clipId = `folder-sticker-${useId().replace(/:/g, "")}`
  const { palette, isOverridden } = useThemeColorContext()
  const paper = isOverridden ? palette.base : "#fff5dc"
  const lime = isOverridden ? palette.secondary : "#e6fa91"
  const lilac = isOverridden ? palette.primary : "#d8c9ff"
  const peach = isOverridden ? palette.surface : "#ffa883"
  const shadow =
    "drop-shadow(0 3px 1px #00000022) drop-shadow(0 5px 5px #00000012)"
  return (
    <div
      aria-hidden
      className="folder-stickers pointer-events-none absolute inset-0 z-20 overflow-visible"
    >
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path
              transform="matrix(0.000198334 0 0 0.000411765 0 -0.12)"
              d="M2253.12 365.705C2286.11 407.569 2336.48 432 2389.78 432H4868C4964.1 432 5042 509.902 5042 606V2546C5042 2642.1 4964.1 2720 4868 2720H174C77.9026 2720 0 2642.1 0 2546V174C0 77.9024 77.9025 0 174 0H1880.49C1933.79 0 1984.15 24.4314 2017.15 66.2953L2253.12 365.705Z"
            />
          </clipPath>
        </defs>
      </svg>
      <div className="absolute inset-0" style={{ clipPath: `url(#${clipId})` }}>
        <svg
          viewBox="0 0 154 64"
          className="absolute top-[65px] -left-3 w-[146px] -rotate-[11deg] overflow-visible transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-5 group-hover:-rotate-3 motion-reduce:transition-none"
          style={{ filter: shadow, color: readableInkOn(paper) }}
        >
          <path
            d="M11 3 145 6q6 0 6 7l-3 40q0 6-7 6L9 61q-7 0-6-8L5 11q0-8 6-8Z"
            fill={paper}
            stroke="white"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path
            d="M130 47q14 2 18-9l-1 15q0 6-7 6l-17 1Z"
            fill="white"
            fillOpacity=".6"
          />
          <path
            d="M18 18h14v25l-7-5-7 5V18Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="m24 26 3 3 6-8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <text
            x="42"
            y="26"
            fill="currentColor"
            fontSize="12"
            fontWeight="800"
            letterSpacing=".3"
          >
            SAHIL’S
          </text>
          <text
            x="42"
            y="42"
            fill="currentColor"
            fontSize="9"
            fontWeight="700"
            letterSpacing="1.3"
          >
            RABBIT HOLES
          </text>
          <path d="m117 15 2 4 4 1-4 2-1 4-2-4-4-1 4-2Z" fill="currentColor" />
        </svg>
        <svg
          viewBox="0 0 92 92"
          className="absolute top-[61px] -right-2 w-[77px] rotate-[12deg] overflow-visible transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-x-4 group-hover:rotate-3 motion-reduce:transition-none"
          style={{ filter: shadow, color: readableInkOn(lime) }}
        >
          <path
            d="m46 2 9 10 14-2 4 14 14 5-3 14 6 12-12 9-1 14-15 1-10 11-12-7-14 4-7-13-14-4 2-15L2 43l11-10 1-14 15-2L36 5Z"
            fill={lime}
            stroke="white"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <ellipse
            cx="46"
            cy="39"
            rx="21"
            ry="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            transform="rotate(-18 46 39)"
          />
          <ellipse
            cx="46"
            cy="39"
            rx="9"
            ry="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            transform="rotate(-18 46 39)"
          />
          <path
            d="m26 45 39-12M29 32l29-9M34 54l29-9"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <text
            x="46"
            y="68"
            textAnchor="middle"
            fill="currentColor"
            fontSize="8.5"
            fontWeight="800"
            letterSpacing=".8"
          >
            STAY WEIRD
          </text>
        </svg>
        <svg
          viewBox="0 0 118 38"
          className="absolute -top-3 right-[76px] w-[111px] rotate-[8deg] overflow-visible transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-y-12 group-hover:-rotate-3 motion-reduce:transition-none"
          style={{ filter: shadow, color: readableInkOn(lilac) }}
        >
          <path
            d="m3 5 18 1 2-3 6 3 8-2 7 3 9-4 9 3 10-2 8 3 10-3 8 2 16-1-6 14 5 13-19-1-9 3-7-3-8 2-10-3-10 4-9-3-9 2-8-2-9 2L4 31l5-13Z"
            fill={lilac}
            stroke="white"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <text
            x="59"
            y="23"
            textAnchor="middle"
            fill="currentColor"
            fontSize="10"
            fontWeight="800"
            letterSpacing="1"
          >
            INTERNET GEMS
          </text>
        </svg>
        <svg
          viewBox="0 0 50 50"
          className="absolute top-[88px] left-[52%] w-11 rotate-[10deg] overflow-visible transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-2 group-hover:-rotate-6 motion-reduce:transition-none"
          style={{ filter: shadow, color: readableInkOn(peach) }}
        >
          <path
            d="M14 3h23l11 12v22L36 48H14L3 36V15Z"
            fill={peach}
            stroke="white"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path
            d="M13 15h10v6H13v6h10v6H13m15-18v18m0-18 6 9 6-9v18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="square"
            strokeLinejoin="round"
          />
          <text
            x="25"
            y="42"
            textAnchor="middle"
            fill="currentColor"
            fontSize="5"
            fontWeight="700"
            letterSpacing="1.5"
          >
            FOUND IT
          </text>
        </svg>
      </div>
    </div>
  )
}
