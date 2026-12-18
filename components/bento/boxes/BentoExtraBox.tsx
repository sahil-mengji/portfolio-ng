"use client"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { Check, Copy } from "lucide-react"
import { useThemeColorContext } from "@/components/theme-provider"
import { readableInkOn } from "@/lib/color-utils"
import { HomeBox } from "@/components/bento/HomeBox"

const DEFAULT_SURFACE = "#7b0000"

const subscribeOrigin = () => () => {}
const clientOrigin = () => window.location.origin
const serverOrigin = () => ""

export function BentoExtraBox() {
  const { palette, isOverridden } = useThemeColorContext()
  const surface = isOverridden ? palette.surface : DEFAULT_SURFACE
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
      surfaceOverride={DEFAULT_SURFACE}
      outerClassName="bento-extra h-full w-full"
      className="relative overflow-hidden p-0"
    >
      <button
        type="button"
        disabled={!url}
        onClick={copy}
        aria-label={copied ? "Link copied" : "Copy this site’s link"}
        className="group/qr absolute inset-0.5 grid place-items-center rounded-lg outline-offset-2 focus-visible:outline-2"
        style={{ color: ink }}
      >
        {/* The QR is a CSS alpha mask instead of ~2,900 inline SVG nodes:
            the background colour paints the modules and follows the theme. */}
        <span aria-hidden className="block h-full w-full scale-[1.1667]">
          <span
            className="block h-full w-full"
            style={{
              backgroundColor: ink,
              WebkitMaskImage: "url(/qrcode_mask.svg)",
              WebkitMaskPosition: "center",
              WebkitMaskRepeat: "no-repeat",
              WebkitMaskSize: "100% 100%",
              maskImage: "url(/qrcode_mask.svg)",
              maskPosition: "center",
              maskRepeat: "no-repeat",
              maskSize: "100% 100%",
            }}
          />
        </span>
        <span
          className={`pointer-events-none absolute grid size-[19%] place-items-center rounded-[25%] border-[3px] shadow-sm transition-opacity duration-200 ${
            copied
              ? "opacity-100"
              : "opacity-0 group-hover/qr:opacity-100 group-focus-visible/qr:opacity-100"
          }`}
          style={{ background: ink, color: surface, borderColor: surface }}
        >
          <Copy
            aria-hidden
            className={`absolute size-[54%] transition-[opacity,transform] duration-200 ${
              copied ? "scale-75 opacity-0" : "scale-100 opacity-100"
            }`}
          />
          <Check
            aria-hidden
            className={`absolute size-[62%] transition-[opacity,transform] duration-300 ${
              copied ? "scale-100 opacity-100" : "scale-50 opacity-0"
            }`}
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
