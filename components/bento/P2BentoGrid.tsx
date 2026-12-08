"use client"

import { motion, useReducedMotion } from "motion/react"
import dynamic from "next/dynamic"
import { Deferred } from "@/components/runtime/deferred"

const BentoGithubBox = dynamic(() =>
  import("./boxes/BentoGithubBox").then((m) => m.BentoGithubBox)
)
const BentoSocialBox = dynamic(() =>
  import("./boxes/BentoSocialBox").then((m) => m.BentoSocialBox)
)
const BentoProjectsBox = dynamic(() =>
  import("./boxes/BentoProjectsBox").then((m) => m.BentoProjectsBox)
)
const BentoExtraBox = dynamic(() =>
  import("./boxes/BentoExtraBox").then((m) => m.BentoExtraBox)
)
const BentoNotchedBox = dynamic(() =>
  import("./boxes/BentoNotchedBox").then((m) => m.BentoNotchedBox)
)
const BentoColorPickerBox = dynamic(() =>
  import("./boxes/BentoColorPickerBox").then((m) => m.BentoColorPickerBox)
)
const BentoMapBox = dynamic(() =>
  import("./boxes/BentoMapBox").then((m) => m.BentoMapBox)
)
const BentoGalleryBox = dynamic(() =>
  import("./boxes/BentoGalleryBox").then((m) => m.BentoGalleryBox)
)
const BentoBannerBox = dynamic(() =>
  import("./boxes/BentoBannerBox").then((m) => m.BentoBannerBox)
)

const ITEMS = [
  { key: "notch", Comp: BentoNotchedBox, area: "notch" },
  { key: "projects", Comp: BentoProjectsBox, area: "projects" },
  { key: "banner", Comp: BentoBannerBox, area: "banner" },
  { key: "github", Comp: BentoGithubBox, area: "github" },
  { key: "extra", Comp: BentoExtraBox, area: "extra" },
  { key: "social", Comp: BentoSocialBox, area: "social" },
  // The color lab takes the old circuit badge footprint.
  { key: "colorpicker", Comp: BentoColorPickerBox, area: "resume" },
  // Products shipped takes the color lab's previous footprint.
  { key: "products", Comp: BentoGalleryBox, area: "colorpicker" },
  { key: "map", Comp: BentoMapBox, area: "map" },
  // Pocket Rhythm is kept out of the grid; component remains available.
  // Circuit badge, beats, terminal, and Orbit Study stay out of the grid.
  // Their component files remain available for later reuse.
] as const

export function P2BentoGrid({ bleed = false }: { bleed?: boolean }) {
  const reducedMotion = useReducedMotion()

  return (
    <div className="w-full max-w-none min-w-0 space-y-3">
      <div
        className={`mt-6 grid w-full min-w-0 ${bleed ? "bento-grid bento-grid--bleed" : "bento-grid"}`}
      >
        {ITEMS.map(({ key, Comp, area }) => (
          <motion.div
            key={key}
            className={`bento-${area} h-full w-full min-w-0 ${area === "notch" ? "relative z-10 overflow-visible" : ""}`}
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: reducedMotion ? 0 : 0.3 }}
          >
            <Deferred>
              <Comp />
            </Deferred>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export default P2BentoGrid
