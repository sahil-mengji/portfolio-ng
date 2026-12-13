"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"

// The 3D lanyard (three.js) only has room to swing in the left gutter at
// `lg` and up, next to the half-width banner tabs. Below that the tabs are
// full-width, so the badge would cover the content it floats over — and
// phones would pay the three.js download for a scene they cannot use.
// Dynamic-importing the badge here keeps its whole module graph (three,
// jack artwork) out of the mobile bundle entirely.
const LanyardCircuitBadge = dynamic(
  () =>
    import("@/components/lanyard-circuit-badge").then(
      (m) => m.LanyardCircuitBadge
    ),
  { ssr: false }
)

export function LanyardViewportGate() {
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)")
    const sync = () => setEnabled(media.matches)
    sync()
    media.addEventListener("change", sync)
    return () => media.removeEventListener("change", sync)
  }, [])

  return enabled ? <LanyardCircuitBadge /> : null
}
