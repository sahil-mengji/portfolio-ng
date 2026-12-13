"use client"

import { useEffect, useRef, useState } from "react"
import styles from "./website-screen-outro.module.css"

type Vec = { x: number; y: number }
type Box = { x: number; y: number; w: number; h: number }

type MovableConfig = {
  id: string
  label: string
  handle: string
  match: (part: string) => boolean
}

type MovableState = {
  id: string
  groups: SVGGElement[]
  base: Box
  dx: number
  dy: number
}

const MOVABLES: MovableConfig[] = [
  {
    id: "keyboard",
    label: "Move keyboard",
    handle: "keyboard.case",
    match: (part) => part.startsWith("keyboard."),
  },
  {
    id: "mouse",
    label: "Move mouse",
    handle: "mouse.shell",
    match: (part) => part.startsWith("mouse."),
  },
  {
    id: "notebook",
    label: "Move notebook",
    handle: "notebook.block",
    match: (part) => part.startsWith("notebook."),
  },
  {
    id: "plant",
    label: "Move plant",
    handle: "plant.pot-front",
    match: (part) => part.startsWith("plant."),
  },
  {
    id: "candle",
    label: "Move candle",
    handle: "candle.wax",
    match: (part) => part.startsWith("candle."),
  },
  {
    id: "cola",
    label: "Move cola can",
    handle: "cola.body",
    match: (part) => part.startsWith("cola."),
  },
  {
    id: "chair",
    label: "Move chair",
    handle: "chair.seat",
    match: (part) => part.startsWith("chair."),
  },
]

const CHAIR_GAP = 6
const SCENE_PAD = 8
const ITEM_GAP = 4

const TABLE_TOP_IDS = new Set([
  "keyboard",
  "mouse",
  "notebook",
  "plant",
  "candle",
  "cola",
])

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function boxesOverlap(a: Box, b: Box, pad: number) {
  return (
    a.x < b.x + b.w + pad &&
    a.x + a.w + pad > b.x &&
    a.y < b.y + b.h + pad &&
    a.y + a.h + pad > b.y
  )
}

function partName(group: SVGGElement) {
  return (group.getAttribute("data-part") || "").replace(/#.*/, "")
}

function unionBox(groups: SVGGElement[]): Box {
  let x0 = Infinity
  let y0 = Infinity
  let x1 = -Infinity
  let y1 = -Infinity
  for (const group of groups) {
    const box = group.getBBox()
    if (!box.width && !box.height) continue
    x0 = Math.min(x0, box.x)
    y0 = Math.min(y0, box.y)
    x1 = Math.max(x1, box.x + box.width)
    y1 = Math.max(y1, box.y + box.height)
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
}

/** Approximate the isometric tabletop as a quad from the desk-top outline. */
function tablePolygon(deskTop: SVGGElement | undefined): Vec[] | null {
  if (!deskTop) return null
  const points: Vec[] = []
  deskTop.querySelectorAll<SVGPathElement>("path").forEach((path) => {
    const length = path.getTotalLength()
    if (!length) return
    const steps = Math.min(240, Math.max(48, Math.round(length / 12)))
    for (let i = 0; i <= steps; i += 1) {
      const point = path.getPointAtLength((length * i) / steps)
      points.push({ x: point.x, y: point.y })
    }
  })
  if (points.length < 4) return null
  const minX = points.reduce((a, p) => (p.x < a.x ? p : a))
  const maxX = points.reduce((a, p) => (p.x > a.x ? p : a))
  const minY = points.reduce((a, p) => (p.y < a.y ? p : a))
  const maxY = points.reduce((a, p) => (p.y > a.y ? p : a))
  const quad = [minX, minY, maxX, maxY]
  const cx = quad.reduce((sum, p) => sum + p.x, 0) / quad.length
  const cy = quad.reduce((sum, p) => sum + p.y, 0) / quad.length
  return quad.map((p) => ({
    x: cx + (p.x - cx) * 0.94,
    y: cy + (p.y - cy) * 0.94,
  }))
}

function xRangeAtY(poly: Vec[], y: number): [number, number] | null {
  const xs: number[] = []
  for (let i = 0; i < poly.length; i += 1) {
    const a = poly[i]
    const b = poly[(i + 1) % poly.length]
    if ((a.y <= y && b.y >= y) || (b.y <= y && a.y >= y)) {
      if (a.y === b.y) {
        xs.push(a.x, b.x)
      } else {
        const t = (y - a.y) / (b.y - a.y)
        xs.push(a.x + t * (b.x - a.x))
      }
    }
  }
  return xs.length ? [Math.min(...xs), Math.max(...xs)] : null
}

function yRangeAtX(poly: Vec[], x: number): [number, number] | null {
  const ys: number[] = []
  for (let i = 0; i < poly.length; i += 1) {
    const a = poly[i]
    const b = poly[(i + 1) % poly.length]
    if ((a.x <= x && b.x >= x) || (b.x <= x && a.x >= x)) {
      if (a.x === b.x) {
        ys.push(a.y, b.y)
      } else {
        const t = (x - a.x) / (b.x - a.x)
        ys.push(a.y + t * (b.y - a.y))
      }
    }
  }
  return ys.length ? [Math.min(...ys), Math.max(...ys)] : null
}

function clampToPolygon(poly: Vec[], x: number, y: number): Vec {
  const ys = poly.map((p) => p.y)
  y = clamp(y, Math.min(...ys), Math.max(...ys))
  for (let pass = 0; pass < 2; pass += 1) {
    const xRange = xRangeAtY(poly, y)
    if (xRange) x = clamp(x, xRange[0], xRange[1])
    const yRange = yRangeAtX(poly, x)
    if (yRange) y = clamp(y, yRange[0], yRange[1])
  }
  return { x, y }
}

function enableDeskDragging(svg: SVGSVGElement) {
  const groups = Array.from(svg.querySelectorAll<SVGGElement>("g[data-part]"))
  const originals = new WeakMap<SVGGElement, string>()

  const states = new Map<string, MovableState>()
  for (const config of MOVABLES) {
    const members = groups.filter((group) => config.match(partName(group)))
    if (!members.length) continue
    for (const group of members) {
      originals.set(group, group.getAttribute("transform") || "")
      group.classList.add("dk-draggable")
    }
    states.set(config.id, {
      id: config.id,
      groups: members,
      base: unionBox(members),
      dx: 0,
      dy: 0,
    })
  }

  // Detail layers drawn outside their data-part group but tied to a movable.
  const extras: Record<string, Element[]> = {
    candle: [
      ...svg.querySelectorAll(".dk-wick"),
      ...svg.querySelectorAll(".dk-flame-fallback:not(.dk-pool-fallback)"),
      ...svg.querySelectorAll(".dk-pool-fallback"),
    ],
    chair: [...svg.querySelectorAll('path.dk-halo[data-motion="chair"]')],
  }
  for (const [id, nodes] of Object.entries(extras)) {
    const state = states.get(id)
    if (!state) continue
    for (const node of nodes) {
      const group = node as unknown as SVGGElement
      if (state.groups.includes(group)) continue
      state.groups.push(group)
      originals.set(group, group.getAttribute("transform") || "")
      group.classList.add("dk-draggable")
      group.setAttribute("data-drag-owner", id)
    }
  }

  const deskLeft = (() => {
    const deskTop = groups.find((group) => partName(group) === "desk.top")
    let left = Infinity
    for (const group of groups) {
      if (!partName(group).startsWith("desk.")) continue
      left = Math.min(left, group.getBBox().x)
    }
    return deskTop ? left : left
  })()

  const viewBox = svg.viewBox.baseVal
  const sceneW = viewBox.width || 1400
  const sceneH = viewBox.height || 1040
  const poly = tablePolygon(
    groups.find((group) => partName(group) === "desk.top")
  )

  const apply = (state: MovableState, dx: number, dy: number) => {
    state.dx = dx
    state.dy = dy
    const transform = `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`
    for (const group of state.groups) {
      const original = originals.get(group)
      group.setAttribute(
        "transform",
        original ? `${transform} ${original}` : transform
      )
    }
  }

  const boxAt = (state: MovableState, dx: number, dy: number): Box => ({
    x: state.base.x + dx,
    y: state.base.y + dy,
    w: state.base.w,
    h: state.base.h,
  })

  const collides = (state: MovableState, dx: number, dy: number) => {
    const candidate = boxAt(state, dx, dy)
    for (const other of states.values()) {
      if (other === state || !TABLE_TOP_IDS.has(other.id)) continue
      if (boxesOverlap(candidate, boxAt(other, other.dx, other.dy), ITEM_GAP))
        return true
    }
    return false
  }

  const constrain = (state: MovableState, rawDx: number, rawDy: number) => {
    const { base } = state
    if (state.id === "chair") {
      const maxX = deskLeft - CHAIR_GAP - base.w
      const nx = clamp(base.x + rawDx, SCENE_PAD, Math.max(SCENE_PAD, maxX))
      const ny = clamp(
        base.y + rawDy,
        SCENE_PAD,
        Math.max(SCENE_PAD, sceneH - SCENE_PAD - base.h)
      )
      return { dx: nx - base.x, dy: ny - base.y }
    }
    if (!poly) {
      const nx = clamp(base.x + rawDx, SCENE_PAD, sceneW - SCENE_PAD - base.w)
      const ny = clamp(base.y + rawDy, SCENE_PAD, sceneH - SCENE_PAD - base.h)
      return { dx: nx - base.x, dy: ny - base.y }
    }
    const anchor = clampToPolygon(
      poly,
      base.x + base.w / 2 + rawDx,
      base.y + base.h + rawDy
    )
    let dx = anchor.x - (base.x + base.w / 2)
    let dy = anchor.y - (base.y + base.h)

    if (collides(state, dx, dy)) {
      // Slide up to the contact point instead of stopping short.
      const fromX = state.dx
      const fromY = state.dy
      let lo = 0
      let hi = 1
      for (let i = 0; i < 16; i += 1) {
        const t = (lo + hi) / 2
        if (collides(state, fromX + (dx - fromX) * t, fromY + (dy - fromY) * t))
          hi = t
        else lo = t
      }
      dx = fromX + (dx - fromX) * lo
      dy = fromY + (dy - fromY) * lo
    }

    return { dx, dy }
  }

  let drag: {
    state: MovableState
    startX: number
    startY: number
    originDx: number
    originDy: number
    pointerId: number
  } | null = null

  const toUser = (clientX: number, clientY: number): Vec => {
    const matrix = svg.getScreenCTM()
    if (!matrix) return { x: 0, y: 0 }
    const point = new DOMPoint(clientX, clientY).matrixTransform(
      matrix.inverse()
    )
    return { x: point.x, y: point.y }
  }

  const onPointerDown = (event: PointerEvent) => {
    const target = event.target as Element | null
    const partGroup = target?.closest?.("g[data-part]") as SVGGElement | null
    let state: MovableState | undefined
    if (partGroup) {
      const name = partName(partGroup)
      const config = MOVABLES.find((candidate) => candidate.match(name))
      if (config) state = states.get(config.id)
    }
    if (!state) {
      const owned = target?.closest?.("[data-drag-owner]")
      const id = owned?.getAttribute("data-drag-owner")
      if (id) state = states.get(id)
    }
    if (!state) return
    const point = toUser(event.clientX, event.clientY)
    drag = {
      state,
      startX: point.x,
      startY: point.y,
      originDx: state.dx,
      originDy: state.dy,
      pointerId: event.pointerId,
    }
    for (const member of state.groups) {
      member.setAttribute("data-dragging", "true")
    }
    event.preventDefault()
  }

  const onPointerMove = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.pointerId) return
    const point = toUser(event.clientX, event.clientY)
    const rawDx = drag.originDx + (point.x - drag.startX)
    const rawDy = drag.originDy + (point.y - drag.startY)
    const next = constrain(drag.state, rawDx, rawDy)
    apply(drag.state, next.dx, next.dy)
    event.preventDefault()
  }

  const endDrag = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.pointerId) return
    for (const member of drag.state.groups) {
      member.removeAttribute("data-dragging")
    }
    drag = null
  }

  const onKeyDown = (config: MovableConfig) => (event: KeyboardEvent) => {
    const state = states.get(config.id)
    if (!state) return
    const step = event.shiftKey ? 24 : 6
    let dx = state.dx
    let dy = state.dy
    switch (event.key) {
      case "ArrowLeft":
        dx -= step
        break
      case "ArrowRight":
        dx += step
        break
      case "ArrowUp":
        dy -= step
        break
      case "ArrowDown":
        dy += step
        break
      default:
        return
    }
    event.preventDefault()
    const next = constrain(state, dx, dy)
    apply(state, next.dx, next.dy)
  }

  for (const config of MOVABLES) {
    const state = states.get(config.id)
    if (!state) continue
    const handle =
      state.groups.find((group) => partName(group) === config.handle) ||
      state.groups[0]
    handle.classList.add("dk-handle")
    handle.setAttribute("tabindex", "0")
    handle.setAttribute("role", "button")
    handle.setAttribute("aria-label", config.label)
    handle.addEventListener("keydown", onKeyDown(config))
  }

  svg.addEventListener("pointerdown", onPointerDown)
  window.addEventListener("pointermove", onPointerMove)
  window.addEventListener("pointerup", endDrag)
  window.addEventListener("pointercancel", endDrag)

  return () => {
    svg.removeEventListener("pointerdown", onPointerDown)
    window.removeEventListener("pointermove", onPointerMove)
    window.removeEventListener("pointerup", endDrag)
    window.removeEventListener("pointercancel", endDrag)
  }
}

/** A live, scaled view of the portfolio settling into the monitor at page end. */
export function WebsiteScreenOutro() {
  const stage = useRef<HTMLElement>(null)
  const desk = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [ready, setReady] = useState(false)
  // The live iframe is a second full copy of the site; on phones the monitor
  // aperture is too small to read it. Keep it for `md` and up only.
  const [wideEnough, setWideEnough] = useState(false)

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)")
    const sync = () => setWideEnough(media.matches)
    sync()
    media.addEventListener("change", sync)
    return () => media.removeEventListener("change", sync)
  }, [])

  useEffect(() => {
    const node = stage.current
    if (!node) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setActive(true)
        setShowPreview(true)
        observer.disconnect()
      },
      { rootMargin: "180px 0px", threshold: 0.05 }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!active) return
    const container = desk.current
    if (!container) return
    const controller = new AbortController()
    let cleanup: (() => void) | undefined
    let cancelled = false

    fetch("/footer.svg", { signal: controller.signal })
      .then((response) => (response.ok ? response.text() : Promise.reject()))
      .then((markup) => {
        if (cancelled) return
        container.innerHTML = markup
        const svg = container.querySelector("svg")
        if (!svg) return
        svg.setAttribute("width", "100%")
        svg.setAttribute("height", "100%")
        svg.setAttribute("role", "group")
        cleanup = enableDeskDragging(svg as SVGSVGElement)
        setReady(true)
      })
      .catch(() => {
        /* Keep the static fallback image if the SVG cannot be inlined. */
      })

    return () => {
      cancelled = true
      controller.abort()
      cleanup?.()
      if (container) container.innerHTML = ""
    }
  }, [active])

  return (
    <section
      ref={stage}
      className={styles.outro}
      aria-label="The portfolio settling into the studio monitor"
    >
      <div className={styles.artboard} data-preview-ready={showPreview}>
        <div
          ref={desk}
          className={`${styles.deskArt} ${styles.deskStage}`}
          data-desk-ready={ready}
          aria-hidden={ready ? undefined : true}
        />
        {!ready && (
          <img
            className={styles.deskArt}
            src="/footer.svg"
            alt="An isometric studio desk with a monitor, keyboard, mouse, and chair"
            loading="lazy"
            draggable={false}
          />
        )}
        {showPreview && wideEnough && (
          <iframe
            className={styles.siteScreen}
            src="/?footer-preview=1"
            title="Live portfolio preview on the studio monitor"
            loading="lazy"
            tabIndex={0}
          />
        )}
      </div>
    </section>
  )
}
