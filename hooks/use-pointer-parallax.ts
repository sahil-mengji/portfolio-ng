"use client"
import { useEffect, type RefObject } from "react"
import { useElementActivity } from "@/hooks/use-element-activity"
import { useMediaQuery } from "@/hooks/use-browser-preferences"

/** Animate the element directly, and sleep as soon as the pointer settles. */
export function usePointerParallax(
  trackRef: RefObject<HTMLElement | null>,
  targetRef: RefObject<HTMLElement | null>,
  enabled: boolean
) {
  const { animated } = useElementActivity(trackRef)
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)")
  useEffect(() => {
    const track = trackRef.current,
      target = targetRef.current
    if (!track || !target) return
    if (!enabled || !animated || !finePointer) {
      target.style.transform = "translate3d(0,0,0)"
      return
    }
    let frame = 0,
      shift = 0,
      desired = 0,
      pointerY = innerHeight / 2
    let bounds = { min: 0, max: 0, center: 0 }
    const measure = () => {
      const outer = track.getBoundingClientRect(),
        box = target.getBoundingClientRect()
      const top = box.top - shift,
        bottom = box.bottom - shift
      let min = outer.top + 8 - top,
        max = outer.bottom - 8 - bottom
      if (Math.max(min, 24 - top) <= Math.min(max, innerHeight - 24 - bottom)) {
        min = Math.max(min, 24 - top)
        max = Math.min(max, innerHeight - 24 - bottom)
      }
      bounds = { min, max, center: (top + bottom) / 2 }
      retarget()
    }
    const tick = () => {
      frame = 0
      shift += (desired - shift) * 0.14
      if (Math.abs(desired - shift) < 0.1) shift = desired
      target.style.transform = `translate3d(0,${shift.toFixed(2)}px,0)`
      if (shift !== desired) frame = requestAnimationFrame(tick)
    }
    const retarget = () => {
      desired =
        bounds.min > bounds.max
          ? (bounds.min + bounds.max) / 2
          : Math.max(bounds.min, Math.min(bounds.max, pointerY - bounds.center))
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const move = (event: PointerEvent) => {
      pointerY = event.clientY
      retarget()
    }
    const observer = new ResizeObserver(measure)
    observer.observe(track)
    observer.observe(target)
    measure()
    window.addEventListener("pointermove", move, { passive: true })
    window.addEventListener("scroll", measure, { passive: true })
    window.addEventListener("resize", measure, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener("pointermove", move)
      window.removeEventListener("scroll", measure)
      window.removeEventListener("resize", measure)
      target.style.transform = "translate3d(0,0,0)"
    }
  }, [trackRef, targetRef, enabled, animated, finePointer])
}
