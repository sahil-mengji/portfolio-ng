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

/** Inline the public QR SVG; only recolor modules so the theme controls ink. */
function inlineQrMarkup(source: string) {
  const start = source.indexOf("<svg")
  const markup = start >= 0 ? source.slice(start) : source
  return markup
    .replace(/fill="black"/g, 'fill="currentColor"')
    .replace(/fill="white"/g, 'fill="transparent"')
}

export function BentoExtraBox() {
  const { palette, isOverridden } = useThemeColorContext()
  const surface = isOverridden ? palette.surface : DEFAULT_SURFACE
  const ink = readableInkOn(surface)
  const url = useSyncExternalStore(subscribeOrigin, clientOrigin, serverOrigin)
  const [markup, setMarkup] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [failed, setFailed] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch("/qrcode_c2.svg")
      .then((response) => (response.ok ? response.text() : Promise.reject()))
      .then((source) => {
        if (!cancelled) setMarkup(inlineQrMarkup(source))
      })
      .catch(() => {
        /* Leave the cell without a code if the SVG cannot be loaded. */
      })
    return () => {
      cancelled = true
    }
  }, [])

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
        {markup ? (
          <span
            className="block h-full w-full scale-[1.1667] [&>svg]:block [&>svg]:h-full [&>svg]:w-full [&>svg]:bg-transparent"
            dangerouslySetInnerHTML={{ __html: markup }}
          />
        ) : null}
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
