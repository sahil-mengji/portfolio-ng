"use client"
import { useRef, type ReactNode } from "react"
import { useElementActivity } from "@/hooks/use-element-activity"

/** Reserve layout immediately; initialize expensive interactive code near the viewport. */
export function Deferred({
  children,
  fallback,
  className = "h-full w-full",
  rootMargin = "240px",
}: {
  children: ReactNode
  fallback?: ReactNode
  className?: string
  rootMargin?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const { inView } = useElementActivity(ref, { rootMargin, once: true })
  return (
    <div
      ref={ref}
      className={className}
      data-deferred-state={inView ? "ready" : "waiting"}
    >
      {inView ? children : fallback}
    </div>
  )
}
