"use client"
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import { Check, Copy } from "lucide-react"
import qrcode from "qrcode-generator"
import { useThemeColorContext } from "@/components/theme-provider"
import { getBoxPalette } from "@/components/bento/box-palettes"
import { readableInkOn } from "@/lib/color-utils"
import { HomeBox } from "@/components/bento/HomeBox"

const QUIET = 4
const subscribeOrigin = () => () => {}
const clientOrigin = () => window.location.origin
const serverOrigin = () => ""
export function BentoExtraBox() {
  const { palette, isOverridden } = useThemeColorContext()
  const surface = (isOverridden ? palette : (getBoxPalette("extra") ?? palette))
    .surface
  const ink = readableInkOn(surface)
  const url = useSyncExternalStore(subscribeOrigin, clientOrigin, serverOrigin)
  const [copied, setCopied] = useState(false)
  const [failed, setFailed] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])
  const code = useMemo(() => {
    if (!url) return null
    const qr = qrcode(0, "H")
    qr.addData(url)
    qr.make()
    const size = qr.getModuleCount()
    const corners = [
      [0, 0],
      [size - 7, 0],
      [0, size - 7],
    ]
    const dots: number[][] = []
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const center =
          Math.abs(x + 0.5 - size / 2) < 4 && Math.abs(y + 0.5 - size / 2) < 4
        if (
          qr.isDark(y, x) &&
          !center &&
          !corners.some(
            ([cx, cy]) => x >= cx && x < cx + 7 && y >= cy && y < cy + 7
          )
        )
          dots.push([x + QUIET + 0.5, y + QUIET + 0.5])
      }
    return { size, corners, dots }
  }, [url])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setFailed(false)
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 1800)
    } catch {
      setFailed(true)
    }
  }
  return (
    <HomeBox
      boxKey="extra"
      outerClassName="bento-extra h-full w-full"
      className="relative overflow-hidden p-0"
    >
      <button
        type="button"
        disabled={!code}
        onClick={copy}
        aria-label={copied ? "Link copied" : "Copy this site’s link"}
        className="group/qr absolute inset-1 grid place-items-center rounded-lg outline-offset-2 focus-visible:outline-2"
        style={{ color: ink }}
      >
        {code && (
          <svg
            role="img"
            aria-label="QR code for this website"
            viewBox={`0 0 ${code.size + QUIET * 2} ${code.size + QUIET * 2}`}
            className="h-full w-full"
            fill="currentColor"
          >
            {code.dots.map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r=".44" />
            ))}
            {code.corners.map(([x, y]) => (
              <g
                key={`${x}-${y}`}
                transform={`translate(${x + QUIET} ${y + QUIET})`}
              >
                <rect width="7" height="7" rx="1" />
                <rect
                  x="1"
                  y="1"
                  width="5"
                  height="5"
                  rx=".55"
                  fill={surface}
                />
                <rect x="2" y="2" width="3" height="3" rx=".6" />
              </g>
            ))}
          </svg>
        )}
        <span
          className="absolute grid size-[19%] place-items-center rounded-[25%] border-[3px] shadow-sm"
          style={{ background: ink, color: surface, borderColor: surface }}
        >
          <svg
            aria-hidden
            viewBox="0 0 32 32"
            className={`absolute size-[78%] transition-[opacity,transform] duration-200 group-hover/qr:scale-75 group-hover/qr:opacity-0 group-focus-visible/qr:opacity-0 ${copied ? "scale-75 opacity-0" : ""}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path d="m16 2 12 7v14l-12 7-12-7V9z" />
            <path d="m9 21 4-10 3 6 3-6 4 10M9 21h14" />
          </svg>
          <Copy
            aria-hidden
            className={`absolute size-[54%] transition-[opacity,transform] duration-200 ${copied ? "scale-75 opacity-0" : "scale-75 opacity-0 group-hover/qr:scale-100 group-hover/qr:opacity-100 group-focus-visible/qr:opacity-100"}`}
          />
          <Check
            aria-hidden
            className={`absolute size-[62%] transition-[opacity,transform] duration-300 ${copied ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}
          />
        </span>
      </button>
      <span role="status" className="sr-only">
        {copied
          ? "Site link copied to clipboard"
          : failed
            ? "Could not copy the link. Please copy the address from your browser."
            : ""}
      </span>
    </HomeBox>
  )
}
export default BentoExtraBox
