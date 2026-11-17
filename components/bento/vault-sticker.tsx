"use client"
import { useThemeColorContext } from "@/components/theme-provider"
import { readableInkOn } from "@/lib/color-utils"
import lettering from "./vault-lettering.json"

type VaultStickerId =
  "spring-loaded" | "asterisk-triangle" | "pixel-alien" | "24-fps"
const DEFAULTS = {
  "spring-loaded": "#ff791c",
  "asterisk-triangle": "#302bff",
  "pixel-alien": "#f5f4e9",
  "24-fps": "#fb50d2",
}
const ALIEN = [
  "00100000100",
  "00010001000",
  "00111111100",
  "01101110110",
  "11111111111",
  "10111111101",
  "10100000101",
  "00011011000",
]
const alienPath = ALIEN.flatMap((row, y) =>
  [...row].flatMap((cell, x) =>
    cell === "1" ? [`M${52 + x * 16} ${36 + y * 16}h16v16h-16Z`] : []
  )
).join("")

export function VaultSticker({
  id,
  className,
}: {
  id: VaultStickerId
  className?: string
}) {
  const { palette, isOverridden } = useThemeColorContext()
  const fills = {
    "spring-loaded": palette.primary,
    "asterisk-triangle": palette.brand,
    "pixel-alien": palette.secondary,
    "24-fps": palette.secondary,
  }
  const paper = isOverridden ? fills[id] : DEFAULTS[id]
  const ink = readableInkOn(paper)
  return (
    <svg
      aria-hidden
      viewBox="-10 -10 300 220"
      width="300"
      height="220"
      className={`h-auto ${className ?? ""}`}
    >
      {id === "spring-loaded" && (
        <>
          <rect x="87" y="9" width="106" height="181" rx="43" fill={paper} />
          {[39, 66, 93, 120, 147].map((y) => (
            <ellipse
              key={y}
              cx="140"
              cy={y}
              rx="45"
              ry="20"
              fill="none"
              stroke={ink}
              strokeWidth="3"
            />
          ))}
        </>
      )}
      {id === "asterisk-triangle" && (
        <>
          <path
            d="M124 18q16-23 33 0l94 150q13 22-12 24H41q-25-2-12-24Z"
            fill={paper}
          />
          {[0, 60, 120].map((angle) => (
            <path
              key={angle}
              d="M140 73v73"
              transform={`rotate(${angle} 140 110)`}
              stroke={ink}
              strokeWidth="12"
              strokeLinecap="round"
            />
          ))}
        </>
      )}
      {id === "pixel-alien" && (
        <>
          <path
            d={alienPath}
            fill={ink}
            stroke={paper}
            strokeWidth="24"
            strokeLinejoin="miter"
            paintOrder="stroke fill"
          />
          <path d={alienPath} fill={ink} />
        </>
      )}
      {id === "24-fps" && (
        <>
          <rect x="15" y="62" width="250" height="73" fill={paper} />
          <path d={lettering.d} transform={lettering.transform} fill={ink} />
          <path
            d="m222 77 23 44m0-44-23 44"
            stroke={ink}
            strokeWidth="6"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  )
}
