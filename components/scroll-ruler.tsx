"use client"

import { useEffect, useRef, useState } from "react"
import { defaultPalette, detailStroke } from "@/lib/color-utils"
import { playSfx, SFX } from "@/lib/sound"
import { cn } from "@/lib/utils"

const TICKS = 129
const ink = detailStroke("--secondary-soft", defaultPalette.secondary, 55)
const muted = detailStroke("--secondary-soft", defaultPalette.secondary, 35)
const percentText = (value: number) => `${Math.round(value)}%`

type Marker = {
  id: string
  percent: number
  top: number
  label: string
  preview: string
}

const prefersReduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

export function ScrollRuler() {
  const railRef = useRef<HTMLDivElement>(null)
  const badgeRef = useRef<HTMLDivElement>(null)
  const valueRef = useRef<HTMLSpanElement>(null)
  const hoverRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const previewRef = useRef<HTMLSpanElement>(null)
  const markersRef = useRef<Marker[]>([])
  const [sections, setSections] = useState<Marker[]>([])
  const [activeIndex, setActiveIndex] = useState(0)
  // The rail only renders at `xl` (see the wrapper class below); below that
  // width its 129 tick spans, body ResizeObserver, and scroll painting are
  // pure cost on phones and tablets.
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1280px)")
    const sync = () => setEnabled(media.matches)
    sync()
    media.addEventListener("change", sync)
    return () => media.removeEventListener("change", sync)
  }, [])

  useEffect(() => {
    if (!enabled) return
    const rail = railRef.current,
      badge = badgeRef.current,
      value = valueRef.current
    if (!rail || !badge || !value) return
    const ticks = [...rail.querySelectorAll<HTMLElement>("[data-ruler-tick]")]
    let frame = 0,
      hovering = false,
      hoverPercent = 0,
      maxScroll = 0,
      ticksDirty = true,
      previousTickPosition: number | null = null,
      previousActive = -1
    const paint = () => {
      frame = 0
      const markers = markersRef.current
      const actual =
        maxScroll > 0
          ? Math.max(0, Math.min(100, (window.scrollY / maxScroll) * 100))
          : 0
      const position = hovering ? hoverPercent : actual
      badge.style.top = `${position}%`
      value.textContent = percentText(position)

      // Which section owns the current scroll position (registry-style
      // scroll-spy): last section whose top has passed the upper third.
      const probe = window.scrollY + window.innerHeight * 0.32
      let nextActive = 0
      for (let index = 0; index < markers.length; index++)
        if (markers[index].top <= probe) nextActive = index
      if (nextActive !== previousActive) {
        previousActive = nextActive
        setActiveIndex(nextActive)
      }
      const activeLabel = markers[nextActive]?.label

      rail.setAttribute("aria-valuenow", String(Math.round(actual)))
      rail.setAttribute(
        "aria-valuetext",
        `${Math.round(actual)} percent of page${activeLabel ? ` — ${activeLabel}` : ""}`
      )
      if (hoverRef.current) {
        hoverRef.current.style.opacity = hovering ? "1" : "0"
        hoverRef.current.style.transform =
          position > 85 ? "translateY(-78px)" : "none"
      }
      let nearest = markers[0]
      for (const marker of markers)
        if (
          !nearest ||
          Math.abs(marker.percent - position) <
            Math.abs(nearest.percent - position)
        )
          nearest = marker
      if (labelRef.current)
        labelRef.current.textContent = nearest?.label ?? "Page position"
      if (previewRef.current)
        previewRef.current.textContent = nearest?.preview ?? "Click to jump"

      // Normalised hover wave: every tick scales by a gaussian falloff
      // of its distance from the pointer, so the bulge is smooth and
      // independent of rail length.
      const tickPosition = hovering ? hoverPercent : null
      if (ticksDirty || previousTickPosition !== tickPosition) {
        ticks.forEach((tick, index) => {
          const p = (index / (TICKS - 1)) * 100
          const emphasis = markers.some(
            (marker) => Math.abs(marker.percent - p) < 0.75
          )
            ? 0.3
            : 0
          const wave = hovering
            ? 2.2 * Math.exp(-Math.pow((hoverPercent - p) / 6, 2))
            : 0
          tick.style.transform = `scaleX(${1 + emphasis + wave})`
        })
        ticksDirty = false
        previousTickPosition = tickPosition
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint)
    }
    const measure = () => {
      ticksDirty = true
      maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - innerHeight
      )
      markersRef.current = [
        ...document.querySelectorAll<HTMLElement>("[data-ruler-section]"),
      ]
        .map((element, index) => {
          const top = element.getBoundingClientRect().top + scrollY
          return {
            id: element.id || `ruler-section-${index}`,
            top,
            percent: maxScroll
              ? Math.max(0, Math.min(100, (top / maxScroll) * 100))
              : 0,
            label: element.dataset.rulerLabel ?? "Section",
            preview: element.dataset.rulerPreview ?? "Jump to section",
          }
        })
        .sort((a, b) => a.top - b.top)
      setSections(markersRef.current)
      schedule()
    }
    const seekTo = (top: number) =>
      window.scrollTo({
        top: Math.max(0, top),
        behavior: prefersReduced() ? "instant" : "smooth",
      })
    const point = (event: PointerEvent) => {
      const rect = rail.getBoundingClientRect()
      hoverPercent = Math.max(
        0,
        Math.min(100, ((event.clientY - rect.top) / rect.height) * 100)
      )
      hovering = true
      schedule()
    }
    const leave = () => {
      hovering = false
      schedule()
    }
    const seekPercent = (percent: number) =>
      seekTo((Math.max(0, Math.min(100, percent)) / 100) * maxScroll)
    const click = (event: MouseEvent) => {
      if ((event.target as HTMLElement).closest("[data-ruler-jump]")) return
      const rect = rail.getBoundingClientRect()
      playSfx(SFX.tap, 0.35, true)
      seekPercent(((event.clientY - rect.top) / rect.height) * 100)
    }
    const keyboard = (event: KeyboardEvent) => {
      const actual = maxScroll ? (scrollY / maxScroll) * 100 : 0
      const target =
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? 100
            : event.key === "ArrowDown"
              ? actual + 1
              : event.key === "ArrowUp"
                ? actual - 1
                : event.key === "PageDown"
                  ? actual + 10
                  : event.key === "PageUp"
                    ? actual - 10
                    : null
      if (target !== null) {
        event.preventDefault()
        seekPercent(target)
      }
    }
    const observer = new ResizeObserver(measure)
    observer.observe(document.body)
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", measure)
    window.addEventListener("load", measure)
    rail.addEventListener("pointermove", point, { passive: true })
    rail.addEventListener("pointerleave", leave)
    rail.addEventListener("click", click)
    rail.addEventListener("keydown", keyboard)
    measure()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", measure)
      window.removeEventListener("load", measure)
      rail.removeEventListener("pointermove", point)
      rail.removeEventListener("pointerleave", leave)
      rail.removeEventListener("click", click)
      rail.removeEventListener("keydown", keyboard)
    }
  }, [enabled])

  const jumpTo = (marker: Marker) => {
    playSfx(SFX.tap, 0.5, true)
    window.scrollTo({
      top: Math.max(0, marker.top - 24),
      behavior: prefersReduced() ? "instant" : "smooth",
    })
  }

  const guidelines = (bottom = false) => (
    <div
      aria-hidden
      className={`pointer-events-none absolute right-0 flex h-6 w-5 flex-col justify-around opacity-35 ${bottom ? "bottom-0" : "top-0"}`}
    >
      {Array.from({ length: 6 }, (_, index) => (
        <span
          key={index}
          className="ml-auto h-px"
          style={{ width: index % 2 ? 8 : 16, background: muted }}
        />
      ))}
    </div>
  )

  if (!enabled) return null

  return (
    <div className="group/ruler fixed inset-y-0 right-0 z-40 hidden w-32 select-none focus-within:w-56 hover:w-56 xl:block">
      {guidelines()}
      {guidelines(true)}
      <div
        ref={railRef}
        role="slider"
        aria-label="Page scroll position"
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        tabIndex={0}
        className="absolute inset-y-8 right-0 flex w-full cursor-pointer flex-col items-end justify-between outline-none"
      >
        {Array.from({ length: TICKS }, (_, index) => (
          <span
            key={index}
            aria-hidden
            data-ruler-tick
            className="pointer-events-none h-px origin-right"
            style={{ width: index % 8 === 0 ? 18 : 9, background: ink }}
          />
        ))}

        {/* Section labels — registry behaviour, existing typographic finish.
            They fade/slide in from the rail on hover or focus and jump to
            their section when clicked. */}
        <div className="pointer-events-none absolute inset-y-0 right-8 w-28">
          {sections.map((section, index) => {
            const isActive = index === activeIndex
            return (
              <button
                key={section.id}
                type="button"
                data-ruler-jump
                onClick={() => jumpTo(section)}
                onPointerEnter={() => playSfx(SFX.tap, 0.14, true)}
                className={cn(
                  "pointer-events-none absolute right-0 max-w-full translate-x-2 -translate-y-1/2 truncate rounded-sm px-2 py-0.5 text-right font-mono text-[10px] tracking-wide uppercase opacity-0 transition-[opacity,translate,color] duration-200 motion-reduce:transition-none",
                  "group-hover/ruler:pointer-events-auto group-hover/ruler:translate-x-0 group-hover/ruler:opacity-100",
                  "group-focus-within/ruler:pointer-events-auto group-focus-within/ruler:translate-x-0 group-focus-within/ruler:opacity-100",
                  isActive
                    ? "bg-[var(--accent)] font-semibold text-[var(--accent-foreground)]"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                )}
                style={{
                  top: `${section.percent}%`,
                  transitionDelay: `${index * 30}ms`,
                }}
              >
                {section.label}
              </button>
            )
          })}
        </div>

        <div
          ref={badgeRef}
          className="pointer-events-none absolute top-0 right-0 h-[2px] w-8 transition-[width] duration-200 group-focus-within/ruler:w-32 group-hover/ruler:w-32 motion-reduce:transition-none"
          style={{ background: "var(--accent)" }}
        >
          <div className="absolute -top-3 right-full flex w-max flex-col items-end gap-2">
            <div
              className="rounded-full px-2.5 py-1 font-mono text-[10px] font-bold whitespace-nowrap shadow-md group-focus-within/ruler:ring-2 group-focus-within/ruler:ring-accent-foreground"
              style={{
                background: "var(--accent)",
                color: "var(--accent-foreground)",
              }}
            >
              <span ref={valueRef}>0%</span>{" "}
              <span className="opacity-50">/ 100%</span>
            </div>
            <div
              ref={hoverRef}
              aria-hidden
              className="flex flex-col items-end gap-0.5 opacity-0 transition-opacity duration-150"
            >
              <span
                ref={labelRef}
                className="px-2.5 py-1 text-[10px] font-semibold whitespace-nowrap"
                style={{ color: ink }}
              />
              <span
                ref={previewRef}
                className="max-w-[220px] truncate px-2.5 text-[10px]"
                style={{ color: muted }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
export default ScrollRuler
