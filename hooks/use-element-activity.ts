"use client"

import { useEffect, useState, type RefObject } from "react"
import {
  usePageVisibility,
  useReducedMotionPreference,
} from "@/hooks/use-browser-preferences"

/** One lifecycle for viewport, tab visibility, and the user's motion preference. */
export function useElementActivity<T extends Element>(
  ref: RefObject<T | null>,
  { rootMargin = "0px", once = false } = {}
) {
  const [inView, setInView] = useState(false)
  const pageVisible = usePageVisibility()
  const reducedMotion = useReducedMotionPreference()
  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (!("IntersectionObserver" in window)) {
      const frame = requestAnimationFrame(() => setInView(true))
      return () => cancelAnimationFrame(frame)
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting)
        if (once && entry.isIntersecting) observer.disconnect()
      },
      { rootMargin }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref, rootMargin, once])
  return {
    inView,
    active: inView && pageVisible,
    reducedMotion,
    animated: inView && pageVisible && !reducedMotion,
  }
}
