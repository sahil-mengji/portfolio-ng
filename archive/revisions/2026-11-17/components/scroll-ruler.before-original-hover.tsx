"use client"

import { useEffect, useRef } from "react"
import { defaultPalette, detailStroke } from "@/lib/color-utils"

const TICKS = 129
const ink = detailStroke("--secondary-soft", defaultPalette.secondary, 55)
const muted = detailStroke("--secondary-soft", defaultPalette.secondary, 35)
const percentText = (value: number) => `${Math.round(value)}%`

export function ScrollRuler() {
  const railRef = useRef<HTMLDivElement>(null)
  const badgeRef = useRef<HTMLDivElement>(null)
  const valueRef = useRef<HTMLSpanElement>(null)
  const hoverRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const previewRef = useRef<HTMLSpanElement>(null)
  useEffect(() => {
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
      previousTickPosition: number | null = null
    let markers: { percent: number; label: string; preview: string }[] = []
    const paint = () => {
      frame = 0
      const actual =
        maxScroll > 0
          ? Math.max(0, Math.min(100, (window.scrollY / maxScroll) * 100))
          : 0
      const position = hovering ? hoverPercent : actual
      badge.style.top = `${position}%`
      value.textContent = percentText(position)
      rail.setAttribute("aria-valuenow", String(Math.round(actual)))
      rail.setAttribute(
        "aria-valuetext",
        `${Math.round(actual)} percent of page`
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
      markers = [
        ...document.querySelectorAll<HTMLElement>("[data-ruler-section]"),
      ].map((element) => ({
        percent: maxScroll
          ? Math.max(
              0,
              Math.min(
                100,
                ((element.getBoundingClientRect().top + scrollY) / maxScroll) *
                  100
              )
            )
          : 0,
        label: element.dataset.rulerLabel ?? "Section",
        preview: element.dataset.rulerPreview ?? "Jump to section",
      }))
      schedule()
    }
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
    const seek = (percent: number) =>
      window.scrollTo({
        top: (Math.max(0, Math.min(100, percent)) / 100) * maxScroll,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      })
    const click = (event: MouseEvent) => {
      const rect = rail.getBoundingClientRect()
      seek(((event.clientY - rect.top) / rect.height) * 100)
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
        seek(target)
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
  }, [])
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
        <div
          ref={badgeRef}
          className="pointer-events-none absolute top-0 right-0 h-px w-8 transition-transform duration-200 group-focus-within/ruler:-translate-x-16 group-hover/ruler:-translate-x-16 motion-reduce:transition-none"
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
                className="px-2.5 text-[10px] font-semibold whitespace-nowrap"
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
