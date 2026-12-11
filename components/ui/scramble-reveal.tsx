"use client"

import {
  Children,
  Fragment,
  cloneElement,
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react"

const STYLE_ID = "scramble-reveal-styles"
const CSS = `
.rt-w{white-space:nowrap}
.rt-c,.rt-u{position:relative;contain:style}
.rt-u{display:inline-block}
.rt-fx{position:absolute;left:0;top:0;width:100%;height:100%;opacity:0;pointer-events:none;border-radius:1px;transform-origin:0 0}
`

function injectStyles() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID))
    return
  const el = document.createElement("style")
  el.id = STYLE_ID
  el.textContent = CSS
  document.head.appendChild(el)
}

const segmenter =
  typeof Intl !== "undefined" && Intl.Segmenter
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null

const graphemes = (s: string): string[] =>
  segmenter ? Array.from(segmenter.segment(s), (x) => x.segment) : Array.from(s)

const UNIT_TAGS = new Set([
  "img",
  "svg",
  "video",
  "canvas",
  "picture",
  "iframe",
])
const SPLIT_RE = /(\s+)/
const SPACE_RE = /^\s+$/

function tokenize(str: string): ReactNode[] {
  return str
    .split(SPLIT_RE)
    .filter(Boolean)
    .map((tok, i) =>
      SPACE_RE.test(tok) ? (
        tok
      ) : (
        <span className="rt-w" key={i}>
          {graphemes(tok).map((g, j) => (
            <span className="rt-c" data-rt="c" key={j}>
              <span className="rt-g" style={{ opacity: 0 }}>
                {g}
              </span>
              <i className="rt-fx" aria-hidden="true" />
            </span>
          ))}
        </span>
      )
    )
}

function transform(node: ReactNode): ReactNode {
  if (node == null || typeof node === "boolean") return node
  if (typeof node === "string" || typeof node === "number")
    return tokenize(String(node))
  if (!isValidElement(node)) return node

  const t = node.type
  if (t === "br" || t === "wbr" || t === "hr") return node

  const kids = (node.props as { children?: ReactNode }).children
  const isUnit =
    (typeof t !== "string" && t !== Fragment) ||
    (typeof t === "string" && UNIT_TAGS.has(t)) ||
    kids == null

  if (isUnit) {
    return (
      <span className="rt-u" data-rt="u" style={{ opacity: 0 }}>
        <span className="rt-g" style={{ display: "contents" }}>
          {node}
        </span>
        <i className="rt-fx" aria-hidden="true" />
      </span>
    )
  }
  return cloneElement(
    node as ReactElement<{ children?: ReactNode }>,
    undefined,
    Children.map(kids, transform)
  )
}

const rnd = (i: number, s: number): number => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453
  return x - Math.floor(x)
}

const easeOut = (x: number): number => 1 - (1 - x) * (1 - x)

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  s *= 0.01
  l *= 0.01
  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = l - c * 0.5
  let r = 0
  let g = 0
  let b = 0
  if (h < 60) {
    r = c
    g = x
  } else if (h < 120) {
    r = x
    g = c
  } else if (h < 180) {
    g = c
    b = x
  } else if (h < 240) {
    g = x
    b = c
  } else if (h < 300) {
    r = x
    b = c
  } else {
    r = c
    b = x
  }
  return [
    ((r + m) * 255 + 0.5) | 0,
    ((g + m) * 255 + 0.5) | 0,
    ((b + m) * 255 + 0.5) | 0,
  ]
}

const RGBA_RE =
  /rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+))?\s*\)/i

function parseColor(str: string | null): [number, number, number, number] {
  const m = str && str.match(RGBA_RE)
  if (!m) return [255, 255, 255, 1]
  return [
    Number(m[1]),
    Number(m[2]),
    Number(m[3]),
    m[4] !== undefined ? Number(m[4]) : 1,
  ]
}

const BLOCK_TRANSFORM = "translate3d(0,10%,0) scale(1,.8)"

function shapeTransform(
  kind: "block" | "bar" | "dash",
  unit: boolean,
  r2: number,
  dashSy: string
): string {
  if (unit || kind === "block") return BLOCK_TRANSFORM
  if (kind === "bar") {
    const left = (r2 * 50) | 0
    const scaleX = (28 + ((r2 * 30) | 0)) * 0.01
    return `translate3d(${left}%,10%,0) scale(${scaleX.toFixed(2)},.8)`
  }
  const scaleX = 1 + ((r2 * 3) | 0)
  return `translate3d(0,52%,0) scale(${scaleX},${dashSy})`
}

function getGlyphTarget(el: HTMLElement, unit: boolean): HTMLElement {
  if (!unit) return el.firstChild as HTMLElement
  const first = el.firstChild as HTMLElement
  return (first.firstElementChild as HTMLElement | null) || first
}

type AnimOptions = {
  delay: number
  stagger: number
  blockLead: number
  lineLead: number
  fade: number
  flicker: number
  jitter: number
  hueStep: number
  saturation: number
  lightness: number
}

type Meta = {
  finalRgb: [number, number, number, number] | null
  dashSy: string
}

type Part = {
  el: HTMLElement
  g: HTMLElement
  fx: HTMLElement
  unit: boolean
  hue: number
  rainbow: string
  finalRgb: [number, number, number, number] | null
  dashSy: string
  startTime: number
  phase: number
  step: number
  fxVisible: boolean
  gVisible: boolean
  lastColor: string
}

function runAnimation(
  root: HTMLElement,
  o: AnimOptions,
  onDone?: () => void
): () => void {
  const nodes = root.querySelectorAll<HTMLElement>("[data-rt]")
  const len = nodes.length
  if (len === 0) {
    onDone?.()
    return () => {}
  }

  for (let i = 0; i < len; i++) {
    const el = nodes[i]
    const unit = el.dataset.rt === "u"
    el.style.color = ""
    el.style.opacity = ""
    getGlyphTarget(el, unit).style.opacity = ""
    const fx = el.lastChild as HTMLElement
    fx.style.opacity = "0"
    fx.style.transform = ""
    fx.style.willChange = ""
  }

  const styleCache = new Map<HTMLElement, Meta>()
  const parts = new Array<Part>(len)

  for (let i = 0; i < len; i++) {
    const el = nodes[i]
    const unit = el.dataset.rt === "u"
    const cacheKey = unit ? el : (el.parentElement as HTMLElement)
    let meta = styleCache.get(cacheKey)
    if (!meta) {
      const cs = getComputedStyle(el)
      const fontSize = parseFloat(cs.fontSize) || 14
      const boxH = el.offsetHeight || fontSize * 1.2 || 16
      meta = {
        finalRgb: unit ? null : parseColor(cs.color),
        dashSy: (Math.max(2, 0.09 * fontSize) / boxH).toFixed(4),
      }
      styleCache.set(cacheKey, meta)
    }

    const hue = (i * o.hueStep + 20) % 360
    const [r, g, b] = hslToRgb(hue, o.saturation, o.lightness)
    const jitter = (Math.random() - 0.5) * 2 * o.jitter

    parts[i] = {
      el,
      g: getGlyphTarget(el, unit),
      fx: el.lastChild as HTMLElement,
      unit,
      hue,
      rainbow: `rgb(${r},${g},${b})`,
      finalRgb: meta.finalRgb,
      dashSy: meta.dashSy,
      startTime: o.delay + i * o.stagger + jitter,
      phase: 0,
      step: -1,
      fxVisible: false,
      gVisible: false,
      lastColor: "",
    }
  }

  for (let i = 0; i < len; i++) {
    parts[i].g.style.opacity = "0"
  }

  let raf = 0
  let t0: number | null = null
  let stopped = false
  let firstActive = 0
  const invFlicker = 1 / o.flicker
  const invFade = 1 / o.fade

  const tick = (now: number) => {
    if (stopped) return
    if (t0 === null) t0 = now
    const t = now - t0

    while (firstActive < len && parts[firstActive].phase === 4) {
      firstActive++
    }

    if (firstActive >= len) {
      onDone?.()
      return
    }

    for (let i = firstActive; i < len; i++) {
      const p = parts[i]
      if (p.phase === 4) continue

      if (t - (o.delay + i * o.stagger - o.jitter) < -o.blockLead) break

      const u = t - p.startTime

      if (u < -o.blockLead) {
        continue
      } else if (u < -o.lineLead) {
        if (p.phase !== 1) {
          p.phase = 1
          p.fx.style.willChange = "transform, opacity"
          p.fx.style.backgroundColor = p.rainbow
          p.fx.style.transform = BLOCK_TRANSFORM
          if (!p.fxVisible) {
            p.fx.style.opacity = "1"
            p.fxVisible = true
          }
          if (p.gVisible) {
            p.g.style.opacity = "0"
            p.gVisible = false
          }
        }
      } else if (u < 0) {
        const step = (t * invFlicker) | 0
        if (p.phase !== 2 || p.step !== step) {
          if (p.phase === 0) {
            p.fx.style.willChange = "transform, opacity"
            p.fx.style.backgroundColor = p.rainbow
          }
          p.phase = 2
          p.step = step

          const r = rnd(i, step)
          const r2 = rnd(i + 999, step)
          const peek = !p.unit && r > 0.82

          if (peek !== p.gVisible) {
            p.g.style.opacity = peek ? "1" : "0"
            p.gVisible = peek
          }
          if (!p.unit) {
            const nextColor = peek ? p.rainbow : ""
            if (p.lastColor !== nextColor) {
              p.el.style.color = nextColor
              p.lastColor = nextColor
            }
          }
          if (!p.fxVisible) {
            p.fx.style.opacity = "1"
            p.fxVisible = true
          }
          const kind = r < 0.45 ? "dash" : r < 0.75 ? "bar" : "block"
          p.fx.style.transform = shapeTransform(kind, p.unit, r2, p.dashSy)
        }
      } else if (u < o.fade) {
        if (p.phase !== 3) {
          p.phase = 3
          if (!p.gVisible) {
            p.g.style.opacity = "1"
            p.gVisible = true
          }
          if (p.fxVisible) {
            p.fx.style.opacity = "0"
            p.fxVisible = false
          }
        }
        if (!p.unit && p.finalRgb) {
          const k = easeOut(u * invFade)
          const inv = 1 - k
          const h = (p.hue + u * 0.08) % 360
          const [sr, sg, sb] = hslToRgb(h, o.saturation, o.lightness)
          const [fr, fg, fb, fa] = p.finalRgb
          const cr = (sr * inv + fr * k + 0.5) | 0
          const cg = (sg * inv + fg * k + 0.5) | 0
          const cb = (sb * inv + fb * k + 0.5) | 0
          const ca = inv + fa * k
          const colorStr =
            ca >= 0.999
              ? `rgb(${cr},${cg},${cb})`
              : `rgba(${cr},${cg},${cb},${ca.toFixed(3)})`
          if (p.lastColor !== colorStr) {
            p.el.style.color = colorStr
            p.lastColor = colorStr
          }
        }
      } else {
        p.phase = 4
        if (p.lastColor !== "") {
          p.el.style.color = ""
          p.lastColor = ""
        }
        p.g.style.opacity = ""
        p.fx.style.opacity = "0"
        p.fx.style.transform = ""
        p.fx.style.willChange = ""
      }
    }

    raf = requestAnimationFrame(tick)
  }

  raf = requestAnimationFrame(tick)
  return () => {
    stopped = true
    cancelAnimationFrame(raf)
  }
}

function resetAll(root: HTMLElement) {
  const nodes = root.querySelectorAll<HTMLElement>("[data-rt]")
  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i]
    const unit = el.dataset.rt === "u"
    el.style.color = ""
    el.style.opacity = ""
    getGlyphTarget(el, unit).style.opacity = ""
    const fx = el.lastChild as HTMLElement
    fx.style.opacity = "0"
    fx.style.transform = ""
    fx.style.willChange = ""
  }
}

function hideAll(root: HTMLElement) {
  const nodes = root.querySelectorAll<HTMLElement>("[data-rt]")
  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i]
    const unit = el.dataset.rt === "u"
    getGlyphTarget(el, unit).style.opacity = "0"
  }
}

type TagName = "div" | "span" | "p"

export interface ScrambleRevealHandle {
  replay: () => void
}

export interface ScrambleRevealProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "children"
> {
  children?: ReactNode
  as?: TagName
  trigger?: "inView" | "mount" | "manual"
  delay?: number
  stagger?: number
  blockLead?: number
  lineLead?: number
  fade?: number
  flicker?: number
  jitter?: number
  hueStep?: number
  saturation?: number
  lightness?: number
  threshold?: number
  replayKey?: unknown
  onComplete?: () => void
  style?: CSSProperties
}

export const ScrambleReveal = forwardRef<
  ScrambleRevealHandle,
  ScrambleRevealProps
>(function ScrambleReveal(
  {
    children,
    as = "div",
    className,
    style,
    trigger = "inView",
    delay = 0,
    stagger = 3.5,
    blockLead = 260,
    lineLead = 110,
    fade = 220,
    flicker = 32,
    jitter = 25,
    hueStep = 5,
    saturation = 90,
    lightness = 66,
    threshold = 0.25,
    replayKey,
    onComplete,
    ...rest
  },
  ref
) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const cancelRef = useRef<(() => void) | null>(null)
  const optsRef = useRef<AnimOptions>({
    delay,
    stagger,
    blockLead,
    lineLead,
    fade,
    flicker,
    jitter,
    hueStep,
    saturation,
    lightness,
  })
  const doneRef = useRef(onComplete)
  doneRef.current = onComplete
  optsRef.current = {
    delay,
    stagger,
    blockLead,
    lineLead,
    fade,
    flicker,
    jitter,
    hueStep,
    saturation,
    lightness,
  }

  const content = useMemo(() => Children.map(children, transform), [children])

  const play = useCallback(() => {
    const root = rootRef.current
    if (!root) return
    cancelRef.current?.()
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) {
      resetAll(root)
      doneRef.current?.()
      return
    }
    cancelRef.current = runAnimation(root, optsRef.current, () =>
      doneRef.current?.()
    )
  }, [])

  useImperativeHandle(ref, () => ({ replay: play }), [play])

  useLayoutEffect(() => {
    injectStyles()
    const root = rootRef.current
    if (!root) return
    const reduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) {
      resetAll(root)
      return
    }
    if (trigger !== "manual") hideAll(root)
  }, [trigger])

  useEffect(() => {
    const el = rootRef.current
    if (!el || trigger === "manual") return undefined
    if (trigger === "mount" || typeof IntersectionObserver === "undefined") {
      play()
      return () => cancelRef.current?.()
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          io.disconnect()
          play()
        }
      },
      { threshold }
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelRef.current?.()
    }
  }, [trigger, threshold, replayKey, play])

  const Tag = as as "div"

  return (
    <Tag ref={rootRef} className={className} style={style} {...rest}>
      {content}
    </Tag>
  )
})

ScrambleReveal.displayName = "ScrambleReveal"
