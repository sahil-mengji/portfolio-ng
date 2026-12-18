"use client"

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import { HomeBox } from "@/components/bento/HomeBox"
import { pixelText } from "@/lib/pixel-display"
import { useThemeColorContext } from "@/components/theme-provider"
import { ensureContrast } from "@/lib/color-utils"
import styles from "./lanyard-circuit-badge.module.css"

type DisplayMode = "image" | "color" | "identity" | "companion"
const MODES: {
  id: DisplayMode
  key: string
  name: string
  tone: string
}[] = [
  { id: "image", key: "A", name: "Dithered portrait", tone: "#e06a6a" },
  { id: "color", key: "B", name: "Color spectrum", tone: "#6fcf8f" },
  { id: "identity", key: "C", name: "Sahil Mengji", tone: "#6fa8ff" },
  { id: "companion", key: "D", name: "Pixel companion", tone: "#e6c86a" },
]

function Lcd({
  mode,
  brightness,
  powered,
  paused,
  surface,
  ink,
}: {
  mode: DisplayMode
  brightness: number
  powered: boolean
  paused: boolean
  surface: string
  ink: string
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const portraitRef = useRef<HTMLImageElement | null>(null)
  const [portraitReady, setPortraitReady] = useState(false)

  useEffect(() => {
    const portrait = new Image()
    portrait.decoding = "async"
    portrait.onload = () => {
      portraitRef.current = portrait
      setPortraitReady(true)
    }
    portrait.src = "/profile.jpg"
    return () => {
      portrait.onload = null
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    if (!powered) {
      ctx.fillStyle = "#060b0c"
      ctx.fillRect(0, 0, 240, 180)
      return
    }
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let animation = 0
    let previousFrame = -100
    let visible = true
    const draw = (time: number) => {
      if (visible && !document.hidden && time - previousFrame >= 65) {
        previousFrame = time
        const t = reducedMotion.matches || paused ? 0 : time / 1000
        const background = ctx.createLinearGradient(0, 0, 240, 180)
        background.addColorStop(0, surface)
        background.addColorStop(1, surface)
        ctx.fillStyle = background
        ctx.fillRect(0, 0, 240, 180)
        if (mode === "color") {
          for (let x = 0; x < 240; x += 4) {
            for (let y = 0; y < 180; y += 4) {
              const hue =
                (x * 1.2 + y * 0.28 + Math.sin(y / 24 + t) * 20 + t * 18) % 360
              ctx.fillStyle = `hsl(${hue} 88% ${43 + Math.sin(x / 30 + t + y / 40) * 12}%)`
              ctx.fillRect(x, y, 4, 4)
            }
          }
          ctx.fillStyle = "#061334b8"
          ctx.fillRect(8, 8, 224, 22)
          pixelText(ctx, "COLOR LAB", 14, 15, "#ffffff")
          pixelText(ctx, "RGB / 24 BIT", 148, 15, "#ffffff")
          ctx.fillRect(8, 151, 224, 21)
          pixelText(ctx, "LIVE SPECTRUM", 14, 158, "#ffffff")
        } else if (mode === "image") {
          const portrait = portraitRef.current
          if (portrait?.complete && portrait.naturalWidth > 0) {
            const sampleWidth = 120
            const sampleHeight = 90
            const sample = document.createElement("canvas")
            sample.width = sampleWidth
            sample.height = sampleHeight
            const sampleContext = sample.getContext("2d", {
              willReadFrequently: true,
            })
            if (sampleContext) {
              const scale = Math.max(
                sampleWidth / portrait.naturalWidth,
                sampleHeight / portrait.naturalHeight
              )
              const width = portrait.naturalWidth * scale
              const height = portrait.naturalHeight * scale
              sampleContext.drawImage(
                portrait,
                (sampleWidth - width) / 2,
                (sampleHeight - height) / 2,
                width,
                height
              )
              const pixels = sampleContext.getImageData(
                0,
                0,
                sampleWidth,
                sampleHeight
              )
              const bayer = [
                [0, 8, 2, 10],
                [12, 4, 14, 6],
                [3, 11, 1, 9],
                [15, 7, 13, 5],
              ]
              const palette = [
                [8, 20, 62],
                [35, 76, 142],
                [78, 151, 215],
                [176, 229, 255],
              ]
              for (let y = 0; y < sampleHeight; y++) {
                for (let x = 0; x < sampleWidth; x++) {
                  const index = (y * sampleWidth + x) * 4
                  const luminance =
                    (pixels.data[index] * 0.2126 +
                      pixels.data[index + 1] * 0.7152 +
                      pixels.data[index + 2] * 0.0722) /
                    255
                  const threshold = (bayer[y % 4][x % 4] + 0.5) / 16
                  const level = Math.min(
                    3,
                    Math.floor(luminance * 3 + threshold)
                  )
                  const [red, green, blue] = palette[level]
                  pixels.data[index] = red
                  pixels.data[index + 1] = green
                  pixels.data[index + 2] = blue
                }
              }
              sampleContext.putImageData(pixels, 0, 0)
              ctx.imageSmoothingEnabled = false
              ctx.drawImage(sample, 0, 0, 240, 180)
            }
          } else {
            pixelText(ctx, "LOADING PORTRAIT...", 12, 86, ink)
          }
        } else if (mode === "identity") {
          pixelText(ctx, "PERSONAL ACCESS / 001", 12, 12, ink)
          ctx.fillStyle = "#4d93ff"
          ctx.fillRect(12, 30, 216, 1)
          pixelText(ctx, "SAHIL", 13, 53, ink, 3)
          pixelText(ctx, "MENGJI", 13, 83, ink, 3)
          pixelText(ctx, "DESIGN + DEVELOPMENT", 14, 120, ink)
          pixelText(ctx, "ALWAYS BUILDING.", 14, 151, ink)
          ctx.fillStyle = ink
          ctx.fillRect(215, 150, 6, 8)
        } else {
          pixelText(ctx, "BYTE", 12, 12, ink)
          pixelText(ctx, "SAY HELLO", 155, 12, ink)
          for (let i = 0; i < 18; i++) {
            const x = ((i * 53 + 11) % 218) + 10
            const y = ((i * 29 + 35) % 100) + 30
            ctx.fillStyle = `rgba(98,151,255,${0.15 + (Math.sin(t + i) + 1) * 0.15})`
            ctx.fillRect(x, y, 2, 2)
          }
          const bob = Math.round(Math.sin(t * 2.4) * 4)
          const sprite = [
            "0000011111100000",
            "0001111111111000",
            "0011111111111100",
            "0111111111111110",
            "0111111111111110",
            "1111111111111111",
            "1111111111111111",
            "1111111111111111",
            "0111111111111110",
            "0111111111111110",
            "0111111111111110",
            "0011111111111100",
            "0011101111011100",
            "0001000110001000",
          ]
          const gx = 80,
            gy = 44 + bob
          ctx.shadowColor = "#3a99ff"
          ctx.shadowBlur = 13
          sprite.forEach((row, y) =>
            [...row].forEach((bit, x) => {
              if (bit === "1") {
                ctx.fillStyle = y < 7 ? "#63d4f8" : "#40a6e8"
                ctx.fillRect(gx + x * 5, gy + y * 5, 5, 5)
              }
            })
          )
          ctx.shadowBlur = 0
          ctx.fillStyle = "#102c76"
          const eyeHeight = Math.sin(t * 1.2) > 0.98 ? 2 : 7
          ctx.fillRect(gx + 25, gy + 29, 5, eyeHeight)
          ctx.fillRect(gx + 50, gy + 29, 5, eyeHeight)
          ctx.fillRect(gx + 35, gy + 45, 10, 3)
          ctx.fillStyle = "#c09cff"
          ctx.fillRect(gx + 70, gy - 6, 6, 6)
          pixelText(ctx, "A LITTLE CURIOUS.", 12, 143, ink)
          pixelText(ctx, "A/B/C/D CHOOSE A SCREEN", 12, 159, ink)
        }
      }
      if (
        visible &&
        !document.hidden &&
        !reducedMotion.matches &&
        !paused &&
        (mode === "color" ||
          mode === "companion" ||
          (mode === "image" && !portraitReady))
      )
        animation = window.setTimeout(() => draw(performance.now()), 65)
    }
    const restart = () => {
      clearTimeout(animation)
      previousFrame = -100
      draw(performance.now())
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) restart()
      else clearTimeout(animation)
    })
    observer.observe(canvas)
    const visibility = () => {
      clearTimeout(animation)
      if (!document.hidden && visible) restart()
    }
    document.addEventListener("visibilitychange", visibility)
    reducedMotion.addEventListener("change", restart)
    draw(0)
    return () => {
      clearTimeout(animation)
      observer.disconnect()
      document.removeEventListener("visibilitychange", visibility)
      reducedMotion.removeEventListener("change", restart)
    }
  }, [mode, brightness, powered, paused, surface, ink, portraitReady])

  return (
    <div
      className={styles.lcd}
      style={{ filter: `brightness(${brightness / 100})` }}
    >
      <canvas
        ref={canvasRef}
        width={240}
        height={180}
        className={styles.canvas}
        aria-hidden="true"
      />
      <div className={styles.pixelMatrix} />
      <div className={styles.glassReflection} />
    </div>
  )
}

const PLUNGER_SLICES = Array.from({ length: 14 }, (_, i) => i)

function TactileSwitch() {
  return (
    <span className={styles.tactileSwitch} aria-hidden="true">
      {/* 4 SMD gull-wing metal legs soldered to PCB (z = 0) */}
      <i className={`${styles.pin} ${styles.pinTL}`} />
      <i className={`${styles.pin} ${styles.pinBL}`} />
      <i className={`${styles.pin} ${styles.pinTR}`} />
      <i className={`${styles.pin} ${styles.pinBR}`} />

      {/* Slim 4-sided cuboidal housing base (12px tall from PCB) */}
      <i className={styles.wallTop} />
      <i className={styles.wallBottom} />
      <i className={styles.wallLeft} />
      <i className={styles.wallRight} />

      {/* Brushed metal retainer plate + 4 black corner rivets */}
      <span className={styles.switchPlate}>
        <i className={`${styles.rivet} ${styles.rivetTL}`} />
        <i className={`${styles.rivet} ${styles.rivetTR}`} />
        <i className={`${styles.rivet} ${styles.rivetBL}`} />
        <i className={`${styles.rivet} ${styles.rivetBR}`} />
      </span>

      {/* Tall true-3D cylindrical plunger (38px tall above plate) */}
      <span className={styles.plunger}>
        {PLUNGER_SLICES.map((slice) => (
          <i
            key={slice}
            className={styles.plungerSlice}
            style={{ "--slice": slice } as CSSProperties}
          />
        ))}
        <i className={styles.plungerCap} />
      </span>
    </span>
  )
}

export function LanyardCircuitFace() {
  const [mode, setMode] = useState<DisplayMode>("image")
  const [brightness, setBrightness] = useState(100)
  const [powered, setPowered] = useState(true)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (!powered || paused) return
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (reducedMotion.matches) return
    const timer = window.setInterval(() => {
      if (document.hidden) return
      setMode((current) => {
        const index = MODES.findIndex((item) => item.id === current)
        return MODES[(index + 1) % MODES.length].id
      })
    }, 7000)
    return () => window.clearInterval(timer)
  }, [powered, paused])
  const { palette, isOverridden } = useThemeColorContext()
  const screenSurface = isOverridden ? palette.effectSurface : "#111e62"
  const screenInk = isOverridden ? palette.effectText : "#b0e4ff"
  const deviceStyle = isOverridden
    ? ({
        "--badge-shell": palette.effectSurface,
        "--badge-ink": palette.effectText,
        "--badge-muted": ensureContrast(
          palette.secondary,
          palette.effectSurface
        ),
        "--badge-metal": palette.secondary,
      } as CSSProperties)
    : undefined

  return (
    <HomeBox
      boxKey="resume"
      outerClassName="bento-resume h-full w-full"
      className={styles.lanyardCell}
      allowOverflow
      transparent
    >
      <div className={styles.stage}>
        <div
          className={styles.badge}
          style={deviceStyle}
          role="group"
          aria-label="Interactive personal circuit badge"
        >
          <div className={styles.nameplate}>
            <div className={styles.slot} aria-hidden="true" />
            <div className={styles.testPads} aria-hidden="true">
              {Array.from({ length: 6 }, (_, i) => (
                <i key={i} />
              ))}
            </div>
            <div className={styles.wordmark}>
              <span data-text="Sahil">Sahil</span>
              <span data-text="Mengji">Mengji</span>
            </div>
            <div className={styles.subtitle}>DESIGNER & DEVELOPER</div>
            <svg
              className={styles.illustration}
              viewBox="0 0 300 235"
              fill="none"
              aria-hidden="true"
            >
              <g stroke="#bac5ba" strokeWidth="1.1" opacity=".6">
                <path d="m42 78 13-7 13 7v15l-13 7-13-7zm0 0 13 8 13-8m-13 8v14M232 119l22-12 22 12v26l-22 12-22-12zm0 0 22 13 22-13m-22 13v25" />
                <path d="M54 234v-28c0-38 23-63 54-63s54 25 54 63v28m-89-49c-11-4-21 0-26 9m109-9c11-4 21 0 26 9M84 180q24-15 48 0v27q-24 12-48 0zM108 143v-16m-4 0h8M92 189v7m31-7v7m-22 6q7 5 14 0M66 218l-8 5m94-5 8 5" />
                <ellipse
                  cx="108"
                  cy="193"
                  rx="73"
                  ry="22"
                  transform="rotate(-29 108 193)"
                  strokeDasharray="160 20 28 10"
                />
              </g>
              <path d="m181 172 4 5-4 5-4-5z" fill="#d3b27a" />
              <circle cx="203" cy="199" r="1.5" fill="currentColor" />
              <g stroke="currentColor" opacity=".5" strokeWidth=".8">
                <path d="M210 25h40l12 12v34h-19m-30-40h33l10 10v28m-43-32h28l9 9v20M22 118v-18l12-12h10M21 126v32l12 12v29" />
                <rect x="218" y="61" width="27" height="21" rx="2" />
                <path d="M222 57v4m5-4v4m5-4v4m5-4v4m5-4v4m-20 21v4m5-4v4m5-4v4m5-4v4m5-4v4" />
                <circle cx="211" cy="25" r="2" />
                <circle cx="211" cy="31" r="2" />
                <circle cx="211" cy="37" r="2" />
              </g>
            </svg>
            <div className={styles.serviceControls}>
              <button
                type="button"
                aria-label={powered ? "Power off badge" : "Power on badge"}
                aria-pressed={powered}
                onClick={() => setPowered((value) => !value)}
              >
                <TactileSwitch />
                <span className={styles.serviceKey} aria-hidden="true">
                  ⏻
                </span>{" "}
                POWER
              </button>
              <button
                type="button"
                aria-label={
                  paused ? "Resume badge animation" : "Pause badge animation"
                }
                aria-pressed={paused}
                onClick={() => setPaused((value) => !value)}
              >
                <TactileSwitch />
                <span className={styles.serviceKey} aria-hidden="true">
                  Ⅱ
                </span>{" "}
                HOLD
              </button>
            </div>
            <span className={styles.edition}>PERSONAL EDITION / 001</span>
          </div>

          <div className={styles.hardware}>
            <div className={styles.pcb} aria-hidden="true">
              <svg viewBox="0 0 300 240" preserveAspectRatio="none">
                <g stroke="#a28d51" strokeWidth=".8" fill="none" opacity=".65">
                  <path d="M17 28h18l10 10h14M17 35h14l10 10h18M17 42h10l10 10h22M282 31h-15v25l-10 10M282 38h-10v21l-10 10M20 175v18h47l12 12h38M20 183v18h43l12 12h44M281 178v16h-27l-12 12h-25M281 185v17h-23l-12 12h-29M90 220v-18m5 18v-18m5 18v-18m5 18v-18" />
                </g>
                <g fill="#b2a67c">
                  {[24, 36, 48, 60, 72, 84, 96, 108].map((y) => (
                    <rect key={y} x="12" y={y} width="4" height="4" rx=".6" />
                  ))}
                </g>
              </svg>
              <span className={styles.ribbon} />
              <span className={styles.chip} />
              <span className={styles.oscillator}>24.000</span>
              <span className={styles.usbPort} />
              <span className={styles.resistors}>
                {[0, 1, 2, 3].map((i) => (
                  <i key={i} />
                ))}
              </span>
              <span className={styles.powerLed} />
              <span className={styles.boardLegend}>SM-01 / 3V3</span>
            </div>
            <div className={styles.acrylic} aria-hidden="true" />
            <span className={styles.cutoutScreen} aria-hidden="true" />
            <span className={styles.cutoutSideKeys} aria-hidden="true" />
            <span className={styles.cutoutBottomKeys} aria-hidden="true" />
            <div className={styles.hinge} aria-hidden="true" />

            <div className={styles.displayFrame}>
              <span className={styles.wallTop} aria-hidden="true" />
              <span className={styles.wallBottom} aria-hidden="true" />
              <span className={styles.wallLeft} aria-hidden="true" />
              <span className={styles.wallRight} aria-hidden="true" />
              <Lcd
                mode={mode}
                brightness={brightness}
                powered={powered}
                paused={paused}
                surface={screenSurface}
                ink={screenInk}
              />
            </div>

            <div className={styles.sideControls}>
              <span aria-hidden="true">⌃</span>
              <button
                aria-label="Increase screen brightness"
                title="Increase brightness"
                disabled={brightness >= 120}
                onClick={() =>
                  setBrightness((value) => Math.min(120, value + 20))
                }
              >
                <TactileSwitch />
              </button>
              <button
                aria-label="Decrease screen brightness"
                title="Decrease brightness"
                disabled={brightness <= 60}
                onClick={() =>
                  setBrightness((value) => Math.max(60, value - 20))
                }
              >
                <TactileSwitch />
              </button>
              <span aria-hidden="true">⌄</span>
            </div>

            <div className={styles.controls}>
              {MODES.map((item) => (
                <button
                  key={item.id}
                  aria-label={`Show ${item.name.toLowerCase()}`}
                  aria-pressed={mode === item.id}
                  onClick={() => {
                    setPowered(true)
                    setMode(item.id)
                  }}
                  title={item.name}
                  style={{ "--tone": item.tone } as CSSProperties}
                >
                  <TactileSwitch />
                  <span className={styles.keyLabel}>{item.key}</span>
                </button>
              ))}
            </div>
            <span
              className={`${styles.screw} ${styles.screwLeft}`}
              aria-hidden="true"
            />
            <span
              className={`${styles.screw} ${styles.screwRight}`}
              aria-hidden="true"
            />
          </div>
        </div>
        <span className="sr-only" role="status">
          {MODES.find((item) => item.id === mode)?.name} display. Brightness{" "}
          {brightness} percent. {powered ? "Powered on." : "Powered off."}{" "}
          {paused ? "Animation paused." : ""}
        </span>
      </div>
    </HomeBox>
  )
}

import Lanyard, {
  LANYARD_OVERLAY_HEIGHT,
  LANYARD_OVERLAY_WIDTH,
} from "@/components/lanyard"
import { JACK_SVG } from "@/archive/components/jack-art"

// Use the existing themed Jack artwork as the back texture of the lanyard card,
// with a two-line wordmark rendered in the badge's front typeface (Estrella).
const JACK_BASE = JACK_SVG.slice(JACK_SVG.indexOf("<svg"))
const JACK_FONT_URL = "/estrella-early.otf"

function jackWordmark(fontSrc: string) {
  return (
    `<style>@font-face{font-family:'Estrella';src:url('${fontSrc}') format('opentype');}</style>` +
    `<g transform="rotate(-25)" ` +
    `fill="color-mix(in oklab, var(--secondary-soft, #3e6ee2) 25%, #f5f2e9)" ` +
    `stroke="color-mix(in oklab, var(--accent, #062ec2) 65%, #111a1b)" ` +
    `stroke-width="2.6" stroke-linejoin="round" paint-order="stroke fill">` +
    `<text x="0" text-anchor="middle" font-family="Estrella, serif" font-size="65" letter-spacing="-0.8">` +
    `<tspan x="0" y="-5">Jack of</tspan><tspan x="0" y="35 " word-spacing="10">All Trades</tspan>` +
    `</text></g>`
  )
}

function buildJackCard(
  fontSrc: string | null,
  accent?: string,
  secondary?: string
) {
  let markup = fontSrc
    ? JACK_BASE.replace("</svg>", `${jackWordmark(fontSrc)}</svg>`)
    : JACK_BASE
  if (accent && secondary) {
    markup = markup.replace(
      ">",
      `><style>:root{--accent:${accent};--secondary-soft:${secondary};}</style>`
    )
  }
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`
}

function buildJackFoilMask(fontSrc: string | null) {
  // Luminance mask for the back foil shader, repainted from JACK_BASE so
  // viewBox, coordinates and layer order match the back artwork 1:1
  // (topmost layer wins, as in the artwork itself):
  //   #fff = full foil, #888 = subtle shimmer, #000 = matte.
  // Whitelisted layers are the actual symbol/body selectors in jack-art:
  // suit pips (#SCJ clubs), corner ornaments (#VCJ "J" letterforms, #CJ4
  // lightest-tone details), the CJ3 mid-tone motifs (shimmer only), and
  // the border frames (outer rect + #XCJ inner rect). All other layers
  // (CJ1/CJ2 fills, CJ5 figure linework, CJ6 facial details) stay black.
  const wordmarkMask = fontSrc
    ? `<style>@font-face{font-family:'Estrella';src:url('${fontSrc}') format('opentype');}</style>` +
      `<g id="foil-wordmark" transform="rotate(-25)" fill="#ffffff" stroke="#ffffff" stroke-width="2" stroke-linejoin="round">` +
      `<text x="0" text-anchor="middle" font-family="Estrella, serif" font-size="65" letter-spacing="-0.8">` +
      `<tspan x="0" y="-5">Jack of</tspan><tspan x="0" y="35 " word-spacing="10">All Trades</tspan>` +
      `</text></g>`
    : ""

  // Start matte: force every fill/stroke black, but keep stroke-only
  // artwork (`fill="none"`) transparent inside instead of letting it
  // become a black fill that paints over the layers beneath it.
  let maskMarkup = JACK_BASE.replace(
    ">",
    `><style>
      * { fill: #000000 !important; stroke: #000000 !important; filter: none !important; }
      [fill="none"] { fill: none !important; }
      #SCJ path,
      #CJ4 path,
      #foil-wordmark text,
      #foil-wordmark tspan {
        fill: #ffffff !important;
        stroke: #ffffff !important;
      }
      #VCJ path,
      #XCJ,
      svg > rect[width="239"] {
        fill: none !important;
        stroke: #ffffff !important;
      }
      #CJ3 path {
        fill: #888888 !important;
        stroke: #888888 !important;
      }
    </style><rect x="-1000" y="-1000" width="3000" height="3000" fill="#000000" />`
  )

  if (wordmarkMask) {
    maskMarkup = maskMarkup.replace("</svg>", `${wordmarkMask}</svg>`)
  }

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(maskMarkup)}`
}

const BAND_FONT_URL = "/instrument-serif-latin.woff2"

async function fetchFontDataUri(url: string, format: string) {
  const response = await fetch(url)
  const buffer = await response.arrayBuffer()
  const bytes = new Uint8Array(buffer)
  let binary = ""
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...Array.from(bytes.subarray(i, i + 0x8000)))
  }
  return `data:font/${format};base64,${btoa(binary)}`
}

function bandMarkup(
  fontSrc: string | null,
  accent?: string,
  secondary?: string
) {
  const themed = accent && secondary ? { accent, secondary } : null
  const stopTop = themed
    ? `color-mix(in oklab, ${themed.accent} 22%, #2b3232)`
    : "#343b3b"
  const stopMid = themed
    ? `color-mix(in oklab, ${themed.accent} 14%, #1d2425)`
    : "#232a2b"
  const ink = themed ? themed.secondary : "#d1e3d4"
  const fontFace = fontSrc
    ? `<style>@font-face{font-family:'Instrument Serif';src:url('${fontSrc}') format('woff2');}</style>`
    : ""
  const fontFamily = fontSrc ? "Instrument Serif, serif" : "serif"
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 192">` +
    fontFace +
    `<defs><linearGradient id="band" x2="0" y2="1">` +
    `<stop stop-color="${stopTop}"/>` +
    `<stop offset=".5" stop-color="${stopMid}"/>` +
    `<stop offset="1" stop-color="#171e20"/>` +
    `</linearGradient>` +
    `<pattern id="weave" width="8" height="8" patternUnits="userSpaceOnUse">` +
    `<path d="M0 0h4v1H1v3H0zm4 4h4v1H5v3H4z" fill="${ink}" opacity=".12"/>` +
    `</pattern></defs>` +
    `<rect width="384" height="192" fill="url(#band)"/>` +
    `<rect width="384" height="192" fill="url(#weave)"/>` +
    `<path d="M12 14v164M372 14v164" stroke="${ink}" stroke-opacity=".24" stroke-width="2"/>` +
    `<text x="192" y="116" fill="${ink}" text-anchor="middle" font-family="${fontFamily}" font-weight="400" font-size="49" letter-spacing="6" word-spacing="20">SAHIL MENGJI</text>` +
    `</svg>`
  )
}

function buildBand(
  fontSrc: string | null,
  accent?: string,
  secondary?: string
) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    bandMarkup(fontSrc, accent, secondary)
  )}`
}

export function LanyardCircuitBadge() {
  const faceRef = useRef<HTMLDivElement>(null)
  const [fontSrc, setFontSrc] = useState<string | null>(null)
  const [bandFontSrc, setBandFontSrc] = useState<string | null>(null)
  const [theme, setTheme] = useState<{
    accent: string
    secondary: string
  } | null>(null)

  useEffect(() => {
    let cancelled = false
    fetchFontDataUri(JACK_FONT_URL, "otf")
      .then((src) => {
        if (!cancelled) setFontSrc(src)
      })
      .catch(() => {})
    fetchFontDataUri(BAND_FONT_URL, "woff2")
      .then((src) => {
        if (!cancelled) setBandFontSrc(src)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const root = document.documentElement
    let timer = 0
    const syncTheme = () => {
      if (!root.hasAttribute("data-custom-theme")) {
        setTheme(null)
        return
      }
      const computed = getComputedStyle(root)
      const accent = computed.getPropertyValue("--accent").trim()
      const secondary = computed.getPropertyValue("--secondary-soft").trim()
      setTheme(accent && secondary ? { accent, secondary } : null)
    }
    syncTheme()
    const observer = new MutationObserver(() => {
      window.clearTimeout(timer)
      timer = window.setTimeout(syncTheme, 240)
    })
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["style", "data-custom-theme", "data-theme-tone"],
    })
    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
    }
  }, [])

  const backImage = useMemo(
    () => buildJackCard(fontSrc, theme?.accent, theme?.secondary),
    [fontSrc, theme]
  )

  const backFoilMask = useMemo(() => buildJackFoilMask(fontSrc), [fontSrc])

  const strapImage = useMemo(
    () => buildBand(bandFontSrc, theme?.accent, theme?.secondary),
    [bandFontSrc, theme]
  )

  return (
    <div
      className={`${styles.overlay} pointer-events-none absolute inset-x-0 top-0 h-[980px] w-full`}
    >
      <div
        className={`${styles.interactiveLayer} pointer-events-none relative h-full w-full`}
      >
        <Lanyard
          backFoil={0.85}
          backFoilMask={backFoilMask}
          backImage={backImage}
          cardColor="#1d282a"
          strapColor="#2a2a2a"
          strapImage={strapImage}
          anchor="left"
          cornerRadius={0.75}
          strapLength={0.62}
          strapWidth={1}
          size={0.55}
          faceOverlayRef={faceRef}
        />
        <div
          ref={faceRef}
          aria-label="Interactive circuit badge attached to the lanyard card"
          className="pointer-events-none absolute top-0 left-0 origin-top-left"
          style={{
            height: LANYARD_OVERLAY_HEIGHT,
            visibility: "hidden",
            width: LANYARD_OVERLAY_WIDTH,
            transformStyle: "preserve-3d",
          }}
        >
          <LanyardCircuitFace />
        </div>
      </div>
    </div>
  )
}
