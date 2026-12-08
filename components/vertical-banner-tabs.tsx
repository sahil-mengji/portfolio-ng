"use client"

import { useEffect, useRef, useState, useId } from "react"
import { createPortal } from "react-dom"
import { motion, AnimatePresence } from "motion/react"
import { ExternalLink } from "lucide-react"
import { useThemeColorContext } from "@/components/theme-provider"
import { readableInkOn } from "@/lib/color-utils"
import { Text } from "@/components/ui/text"
import {
  workExperience,
  education,
  achievements,
  certifications,
  skillGroups,
} from "@/lib/dummy-data"
import type {
  WorkExp,
  Education as EducationEntry,
  Achievement as AchievementEntry,
} from "@/lib/dummy-data"
import { WorkCompany } from "@/components/work-timeline"

// Signature color per tab + readable ink on it. The active spine wears
// its full color; the panel wears the same hue as a surface tint (full
// strength would kill theme-text legibility — Text pins var(--text)).
const TAB_COLORS = {
  work: "#A0355C",
  education: "#E4FF9A",
  achievements: "#94B7E3",
  skills: "#DE7A2E",
} as const
const TAB_INK: Record<keyof typeof TAB_COLORS, string> = {
  work: "#FFFFFF",
  education: "#1A1A1A",
  achievements: "#14202E",
  skills: "#1A1A1A",
}
const WEDGE = "polygon(0 13%, 100% 0, 100% 100%, 0 87%)"
// Exact sheet color = the selected tab's color. Text pins var(--text) /
// related tokens explicitly, so the panel retargets them to the tab's
// readable ink — full-strength bg, still legible in every site theme.
// --accent/--surface are retargeted too so timeline rails, dots and tags
// stay visible on the saturated sheet instead of clashing with it.
const panelVars = (
  tab: keyof typeof TAB_COLORS,
  surface = TAB_COLORS[tab] as string
) => {
  const ink = readableInkOn(surface)
  const dim = ink
  return {
    backgroundColor: surface,
    color: ink,
    ["--text" as any]: ink,
    ["--card-text" as any]: ink,
    ["--card-muted" as any]: dim,
    ["--muted-foreground" as any]: dim,
    ["--accent" as any]: ink,
    ["--surface" as any]: surface,
    ["--foreground" as any]: ink,
    ["--ring" as any]: ink,
  } as React.CSSProperties
}

// VerticalBannerTabs — right-anchored tabbed index after the bento grid.
// The section starts at the viewport's right edge and takes width
// leftward up to 72rem. Spine rail (trapezoid tabs) fuses into a
// borderless panel holding one live tab at a time.
const TABS = [
  { id: "work", label: "Work" },
  { id: "education", label: "Education" },
  { id: "achievements", label: "Achievements" },
  { id: "skills", label: "Skills" },
] as const

const TAB_META = {
  work: { title: "Work", blurb: "Roles, teams, and what shipped." },
  education: { title: "Education", blurb: "Degrees, programs, and training." },
  achievements: {
    title: "Achievements",
    blurb: "Awards, recognition, and milestones.",
  },
  skills: {
    title: "Skills",
    blurb: "Tools and strengths, grouped.",
  },
} as const

// Brand icons for skills that have an exact Simple Icons match —
// everything else gets a two-letter monogram tile. Icon Dahlia: colored
// brand glyphs straight from the CDN, no bundle cost.
const SKILL_ICONS: Record<string, string> = {
  JavaScript: "javascript",
  TypeScript: "typescript",
  "C++": "cplusplus",
  C: "c",
  Python: "python",
  HTML: "html5",
  CSS: "css",
  "Tailwind CSS": "tailwindcss",
  "shadcn/ui": "shadcnui",
  React: "react",
  "React Query": "reactquery",
  "React Router": "reactrouter",
  Redux: "redux",
  "React Native": "react",
  "Next.js": "nextdotjs",
  "Node.js": "nodedotjs",
  "Express.js": "express",
  MongoDB: "mongodb",
  JWT: "jsonwebtokens",
  AWS: "amazonwebservices",
  Docker: "docker",
  Nginx: "nginx",
  Kafka: "apachekafka",
  "Socket.io": "socketdotio",
  WebRTC: "webrtc",
  GraphQL: "graphql",
  Prisma: "prisma",
  Firebase: "firebase",
  GitHub: "github",
  NPM: "npm",
  "VS Code": "vscode",
  Linux: "linux",
  Figma: "figma",
  "Adobe Illustrator": "adobeillustrator",
  SVG: "svg",
}

function SkillMonogram({ skill }: { skill: string }) {
  const initials = skill
    .replace(/[^A-Za-z ]/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
  return (
    <span
      aria-hidden
      className="grid size-4 shrink-0 place-items-center rounded-[4px] border border-black/20 font-mono text-[8px] font-semibold"
    >
      {initials}
    </span>
  )
}
// Entry counts per tab, shown small beside the panel title.
const TAB_COUNT: Record<TabId, number> = {
  work: workExperience.length,
  education: education.length,
  achievements: achievements.length,
  skills: skillGroups.reduce((n, g) => n + g.skills.length, 0),
}

type TabId = (typeof TABS)[number]["id"]

// Hovered entry in the right pane (null = default resume view).
type Preview = { tab: TabId; index: number } | null

// Local pool for the scattered photo boards.
const BOARD_POOL = [
  "/thanos/thanos_idle.png",
  "/thanos/thanos_snap.png",
  "/thanos/thanos_time.png",
  "/clouds/cloud-1.png",
  "/clouds/cloud-2.png",
  "/clouds/cloud-3.png",
  "/profile.jpg",
]

// Abstract brick board: photos never overlap — uniform gaps, varied
// x/y placement via column offsets, natural ratios, slight tilts.
// The layout variant is seeded per entry so boards don't look identical.
const BRICK_LAYOUTS = [
  [
    "col-span-4 col-start-1",
    "col-span-3 col-start-4",
    "col-span-4 col-start-2",
  ],
  [
    "col-span-3 col-start-3",
    "col-span-4 col-start-1",
    "col-span-3 col-start-2",
  ],
  [
    "col-span-4 col-start-3",
    "col-span-3 col-start-1",
    "col-span-4 col-start-2",
  ],
]

function PhotoBoard({
  images,
  alt,
  seed = 0,
}: {
  images: [string, string, string]
  alt: string
  seed?: number
}) {
  const [a, b, c] = images
  const srcs = [a, b, c]
  const layout = BRICK_LAYOUTS[seed % BRICK_LAYOUTS.length]
  return (
    <div className="grid w-full max-w-[560px] grid-cols-6 gap-3 lg:gap-4">
      {srcs.map((src, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={`${seed}-${i}`}
          src={src}
          alt={i === 0 ? alt : ""}
          loading="lazy"
          className={`${layout[i]} h-auto w-full rounded-md object-cover shadow-xl`}
        />
      ))}
    </div>
  )
}

function WorkPreview({ w, index }: { w: WorkExp; index: number }) {
  // Entry photos first (e.g. gep1/gep2 for GEP), pool fallback otherwise.
  const fallback = [
    BOARD_POOL[index % BOARD_POOL.length],
    BOARD_POOL[(index + 3) % BOARD_POOL.length],
  ]
  const extras = [...(w.photos ?? []), ...fallback].slice(0, 2)
  const images: [string, string, string] = [w.logo, extras[0], extras[1]]
  return (
    <div className="flex w-full flex-1 items-center justify-center">
      <PhotoBoard images={images} alt={`${w.company} photos`} seed={index} />
    </div>
  )
}

function EducationPreview({ e, index }: { e: EducationEntry; index: number }) {
  const s = e.school.length
  const images: [string, string, string] = [
    BOARD_POOL[s % BOARD_POOL.length],
    BOARD_POOL[(s + 2) % BOARD_POOL.length],
    BOARD_POOL[(s + 4) % BOARD_POOL.length],
  ]
  return (
    <div className="flex w-full flex-1 items-center justify-center">
      <PhotoBoard images={images} alt={e.school} seed={s} />
    </div>
  )
}

function AchievementPreview({
  a,
  index,
}: {
  a: AchievementEntry
  index: number
}) {
  // Entry photos first, pool fallback otherwise (mirrors WorkPreview).
  const fallback = [
    BOARD_POOL[index % BOARD_POOL.length],
    BOARD_POOL[(index + 3) % BOARD_POOL.length],
  ]
  const extras = [...(a.photos ?? []), ...fallback].slice(0, 2)
  const images: [string, string, string] = [
    extras[0],
    extras[1],
    fallback[1 % fallback.length],
  ]
  return (
    <div className="flex w-full flex-1 items-center justify-center">
      <PhotoBoard images={images} alt={a.title} seed={index} />
    </div>
  )
}

function SkillsPreview({ index }: { index: number }) {
  const fallback = [
    BOARD_POOL[index % BOARD_POOL.length],
    BOARD_POOL[(index + 3) % BOARD_POOL.length],
  ]
  const images: [string, string, string] = [
    fallback[0],
    fallback[1],
    BOARD_POOL[(index + 5) % BOARD_POOL.length],
  ]
  return (
    <div className="flex w-full flex-1 items-center justify-center">
      <PhotoBoard images={images} alt="Skill snapshots" seed={index} />
    </div>
  )
}

// Compact pointer-following preview for proof-of-work entries. It is
// portaled so it stays independent of the panel's layout and stacking.
function PreviewPane({
  preview,
  position,
  tooltipRef,
}: {
  preview: Preview
  position: { left: number; top: number }
  tooltipRef: React.RefObject<HTMLDivElement | null>
}) {
  if (!preview || typeof document === "undefined") return null

  const title =
    preview.tab === "work"
      ? workExperience[preview.index].company
      : preview.tab === "education"
        ? education[preview.index].school
        : preview.tab === "achievements"
          ? achievements[preview.index].title
          : skillGroups[preview.index].title

  return createPortal(
    <AnimatePresence mode="wait">
      <motion.div
        key={`${preview.tab}-${preview.index}`}
        ref={tooltipRef}
        role="tooltip"
        className="pointer-events-none fixed z-[126] w-[min(300px,calc(100vw-24px))] overflow-hidden rounded-xl border border-foreground/15 bg-background text-foreground shadow-2xl"
        style={{ left: position.left, top: position.top }}
        initial={{ opacity: 0, y: 8, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 5, scale: 0.98 }}
        transition={{ duration: 0.16, ease: "easeOut" }}
      >
        <header className="flex items-center justify-between gap-3 px-3 pt-2.5">
          <span className="shrink-0 font-mono text-[8px] tracking-[0.14em] opacity-55">
            {TAB_META[preview.tab].title.toUpperCase()} / {preview.index + 1}
          </span>
          <span className="truncate text-right text-xs font-medium">{title}</span>
        </header>
        <div className="flex h-[170px] items-center justify-center overflow-hidden p-3">
          {preview.tab === "work" ? (
            <WorkPreview w={workExperience[preview.index]} index={preview.index} />
          ) : preview.tab === "education" ? (
            <EducationPreview e={education[preview.index]} index={preview.index} />
          ) : preview.tab === "achievements" ? (
            <AchievementPreview a={achievements[preview.index]} index={preview.index} />
          ) : (
            <SkillsPreview index={preview.index} />
          )}
        </div>
      </motion.div>
    </AnimatePresence>,
    document.body
  )
}

// Institute logo in the same bordered squircle frame WorkCompany uses.
// Falls back to a monogram tile when no logo URL is set or it fails.
function EducationLogo({ logo, school }: { logo?: string; school: string }) {
  const [failed, setFailed] = useState(false)
  const initials = school
    .replace(/\(.*?\)/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
  return (
    <span
      className="flex-shrink-0 p-1.5"
      style={
        {
          border:
            "1px solid color-mix(in srgb, var(--text, #111111) 22%, transparent)",
          borderRadius: 16,
          cornerShape: "squircle",
        } as React.CSSProperties
      }
    >
      {logo && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logo}
          alt={`${school} logo`}
          onError={() => setFailed(true)}
          className="block h-8 w-8 bg-white object-contain"
          style={
            { borderRadius: 10, cornerShape: "squircle" } as React.CSSProperties
          }
          loading="lazy"
        />
      ) : (
        <span
          aria-hidden
          className="flex h-8 w-8 items-center justify-center text-xs font-semibold"
          style={{
            borderRadius: 10,
            background:
              "color-mix(in srgb, var(--text, #111111) 10%, transparent)",
          }}
        >
          {initials}
        </span>
      )}
    </span>
  )
}

function Panel({
  children,
  label,
}: {
  children: React.ReactNode
  label: string
}) {
  return (
    <div
      role="tabpanel"
      aria-label={label}
      // key remounts per tab (parent passes key) → enter animation replays.
      className="vbt-panel space-y-4"
    >
      {children}
    </div>
  )
}

export function VerticalBannerTabs() {
  const tabClipId = `index-tab-${useId().replace(/:/g, "")}`
  const { palette, isOverridden } = useThemeColorContext()
  const tabColor = (id: TabId) =>
    isOverridden ? palette.surface : TAB_COLORS[id]
  const [tab, setTab] = useState<TabId>("work")
  const [stuck, setStuck] = useState(false)
  const [preview, setPreview] = useState<Preview>(null)
  const [previewPosition, setPreviewPosition] = useState({ left: 16, top: 16 })
  const previewTargetRef = useRef({ left: 16, top: 16, rotate: 0 })
  const previewCurrentRef = useRef({ left: 16, top: 16, rotate: 0 })
  const previewPointerRef = useRef<{ x: number; y: number } | null>(null)
  const previewFrameRef = useRef<number | null>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const previewTooltipRef = useRef<HTMLDivElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const sectionRef = useRef<HTMLElement>(null)

  // Tab switch always restarts at the section top: jumping from a
  // long tab deep-scrolled into a short one would otherwise land
  // mid-page past the new content. Instant jump (no tween) so the
  // new tab is simply there.
  const go = (id: TabId) => {
    setTab(id)
    setPreview(null)
    const el = sectionRef.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    if (window.scrollY <= top + 4) return
    const target = Math.max(0, top)
    window.scrollTo({ top: target, behavior: "instant" })
  }

  const previewPoint = (event: React.PointerEvent<HTMLElement>) => {
    const width = Math.min(300, window.innerWidth - 24)
    const left = Math.max(
      12,
      Math.min(window.innerWidth - width - 12, event.clientX + 18)
    )
    const top = Math.max(12, Math.min(window.innerHeight - 250, event.clientY + 18))
    const previous = previewPointerRef.current
    previewPointerRef.current = { x: event.clientX, y: event.clientY }
    const dx = previous ? event.clientX - previous.x : 0
    const dy = previous ? event.clientY - previous.y : 0
    previewTargetRef.current = {
      left,
      top,
      rotate: Math.max(-6, Math.min(6, dx * 0.12 - dy * 0.035)),
    }
    const tooltip = previewTooltipRef.current
    if (tooltip) {
      if (previewFrameRef.current === null) {
        previewCurrentRef.current = {
          left: Number.parseFloat(tooltip.style.left) || previewCurrentRef.current.left,
          top: Number.parseFloat(tooltip.style.top) || previewCurrentRef.current.top,
          rotate: Number.parseFloat(tooltip.style.rotate) || 0,
        }
      }
      if (previewFrameRef.current === null) {
        const follow = () => {
          const currentTooltip = previewTooltipRef.current
          if (!currentTooltip) {
            previewFrameRef.current = null
            return
          }
          const current = previewCurrentRef.current
          const target = previewTargetRef.current
          current.left += (target.left - current.left) * 0.19
          current.top += (target.top - current.top) * 0.19
          current.rotate += (target.rotate - current.rotate) * 0.16
          currentTooltip.style.left = `${current.left.toFixed(2)}px`
          currentTooltip.style.top = `${current.top.toFixed(2)}px`
          currentTooltip.style.rotate = `${current.rotate.toFixed(2)}deg`
          const settled =
            Math.abs(target.left - current.left) < 0.15 &&
            Math.abs(target.top - current.top) < 0.15 &&
            Math.abs(target.rotate - current.rotate) < 0.08
          if (settled) {
            current.left = target.left
            current.top = target.top
            current.rotate = target.rotate
            previewFrameRef.current = null
            return
          }
          previewFrameRef.current = requestAnimationFrame(follow)
        }
        previewFrameRef.current = requestAnimationFrame(follow)
      }
    } else {
      setPreviewPosition({ left, top })
    }
  }

  const showPreview = (
    event: React.PointerEvent<HTMLElement>,
    next: NonNullable<Preview>
  ) => {
    previewPoint(event)
    setPreview(next)
  }

  useEffect(
    () => () => {
      if (previewFrameRef.current !== null)
        cancelAnimationFrame(previewFrameRef.current)
    },
    []
  )

  // Stuck-only divider: a 1px sentinel sits just above the sticky
  // header; once it scrolls out of view the header is pinned.
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return
    setStuck(false)
    const io = new IntersectionObserver(
      ([entry]) => setStuck(!entry.isIntersecting),
      {
        threshold: 0,
      }
    )
    io.observe(sentinel)
    return () => io.disconnect()
  }, [tab])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (
      e.key !== "ArrowRight" &&
      e.key !== "ArrowLeft" &&
      e.key !== "ArrowDown" &&
      e.key !== "ArrowUp"
    )
      return
    e.preventDefault()
    const ids = TABS.map((t) => t.id)
    const at = ids.indexOf(tab)
    const fwd = e.key === "ArrowRight" || e.key === "ArrowDown"
    const next = ids[(at + (fwd ? 1 : ids.length - 1)) % ids.length]
    go(next)
    tabRefs.current[ids.indexOf(next)]?.focus()
  }

  return (
    <section
      ref={sectionRef}
      data-ruler-section
      data-ruler-label="Index"
      data-ruler-type="decision"
      data-ruler-preview="Tabbed highlights"
      // Full-bleed to the viewport: maximum width, both edges flush
      // on the screen edges. 50/50 split inside. Bottom breathing room
      // kept; top padding dropped so the work panel starts right under
      // the Proof block's closing lines (the resume aside compensates
      // with an equal top margin, so its rest position never moves).
      className="relative z-[121] pointer-events-none left-1/2 w-screen max-w-[100vw] -translate-x-1/2 pt-0 pb-16 lg:pb-24"
    >
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <defs>
          <clipPath id={tabClipId} clipPathUnits="objectBoundingBox">
            <path d="M.08 .12 L1 0 L1 1 L.08 .88 Q0 .87 0 .83 L0 .17 Q0 .13 .08 .12 Z" />
          </clipPath>
        </defs>
      </svg>
      <div className="pointer-events-auto flex px-0 lg:justify-end">
        {/* Full-width proof panel; the old side resume preview is disabled. */}
        <div className="flex w-full min-w-0 flex-row gap-0 lg:w-1/2 lg:flex-none">
          {/* Side rail stays vertical on phones and is scoped to this section. */}
          <div
            role="tablist"
            aria-label="Index categories"
            aria-orientation="vertical"
            onKeyDown={onKeyDown}
            className="sticky top-20 z-[130] flex h-fit w-11 shrink-0 flex-col -space-y-2 self-start overflow-visible sm:top-24 sm:w-12 md:top-24 md:w-16 md:-space-y-3"
          >
            {TABS.map((t, i) => {
              const active = tab === t.id
              return (
                <button
                  key={t.id}
                  ref={(el) => {
                    tabRefs.current[i] = el
                  }}
                  role="tab"
                  aria-selected={active}
                  aria-controls={`vbt-panel-${t.id}`}
                  id={`vbt-tab-${t.id}`}
                  onClick={() => go(t.id)}
                  className={`paper-grain relative z-[131] flex w-full shrink-0 touch-manipulation flex-col items-center justify-center gap-1 rounded-l-lg rounded-r-none border-0 px-1 py-4 text-sm whitespace-nowrap transition-[background-color,opacity] hover:opacity-100 md:gap-1.5 md:px-0 md:py-8 md:whitespace-normal ${
                    active ? "relative z-10 md:-mr-px" : ""
                  }`}
                  style={{
                    backgroundColor: tabColor(t.id),
                    color: readableInkOn(tabColor(t.id)),
                    opacity: isOverridden && !active ? 0.58 : 1,
                    pointerEvents: "auto",
                    border: "none",
                    boxShadow: "none",
                    clipPath: `url(#${tabClipId})`,
                  }}
                >
                  {/* Uniform serif size; each spine's height stays
                    content-driven (modest fixed padding, text sets length). */}
                  <span className="rotate-180 font-heading text-base font-medium [writing-mode:vertical-rl] sm:text-lg md:text-3xl">
                    {t.label}
                  </span>
                </button>
              )
            })}
          </div>
          {/* Content: borderless, sharp-cornered sheet in the exact active
            tab color — bg matches the selected card 1:1. */}
          <div
            className="paper-grain min-w-0 flex-1 rounded-none p-8 transition-colors duration-300 md:p-14"
            style={panelVars(tab, tabColor(tab))}
            onMouseLeave={() => setPreview(null)}
          >
            <div ref={sentinelRef} aria-hidden className="h-px w-px" />
            <div
              className="paper-grain sticky top-0 z-10 -mx-8 mb-8 flex flex-wrap items-end justify-between gap-2 px-8 pt-4 pb-7 md:-mx-14 md:px-14"
              style={{ backgroundColor: tabColor(tab) }}
            >
              <div>
                <div className="flex items-baseline gap-2">
                  <div className="font-heading text-3xl leading-none md:text-4xl">
                    {TAB_META[tab].title}
                  </div>
                  <span className="font-heading text-lg tabular-nums md:text-xl">
                    ({TAB_COUNT[tab]})
                  </span>
                </div>
                <Text.Body size="sm" className="mt-1.5">
                  {TAB_META[tab].blurb}
                </Text.Body>
              </div>
              {/* Centered stuck divider: hairline + soft glow confined to
                the middle, never touching the panel edges. */}
              <div
                aria-hidden
                className={`pointer-events-none absolute inset-x-0 top-full [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)] transition-opacity duration-200 ${
                  stuck ? "opacity-100" : "opacity-0"
                }`}
              >
                <div className="h-px w-full bg-black/15" />
                <div className="h-1.5 w-full bg-gradient-to-b from-black/15 to-transparent blur-[3px]" />
                <div className="h-2 w-full bg-gradient-to-b from-black/10 to-transparent blur-[7px]" />
                <div className="h-3 w-full bg-gradient-to-b from-black/[0.06] to-transparent blur-[12px]" />
              </div>
            </div>
            {tab === "work" && (
              <Panel key="work" label="Work experience">
                <div className="grid divide-y divide-black/10">
                  {workExperience.map((w, wi) => (
                    <div
                      key={w.company}
                      onPointerEnter={(event) => showPreview(event, { tab: "work", index: wi })}
                      onPointerMove={previewPoint}
                      className={`rounded-md py-6 transition-colors hover:bg-black/[0.04] ${wi === 0 ? "pt-0" : ""} ${wi === workExperience.length - 1 ? "pb-0" : ""}`}
                    >
                      <WorkCompany w={w} />
                    </div>
                  ))}
                </div>
              </Panel>
            )}

            {tab === "education" && (
              <Panel key="education" label="Education">
                <div className="grid divide-y divide-black/10">
                  {education.map((e, ei) => (
                    <div
                      key={e.school}
                      onPointerEnter={(event) => showPreview(event, { tab: "education", index: ei })}
                      onPointerMove={previewPoint}
                      className={`rounded-md py-4 transition-colors hover:bg-black/[0.04] ${ei === 0 ? "pt-0" : ""} ${ei === education.length - 1 ? "pb-0" : ""}`}
                    >
                      {/* Line 1: logo + institute name. Line 2: degree + period. */}
                      <div className="flex items-center gap-3">
                        <EducationLogo logo={e.logo} school={e.school} />
                        <div>
                          <Text.Body className="leading-snug font-medium">
                            {e.school}
                          </Text.Body>
                          <Text.Body size="sm" className="mt-0.5">
                            {e.degree} · {e.period} · {e.location}
                          </Text.Body>
                        </div>
                      </div>
                      <ul className="mt-2 list-inside list-disc space-y-1">
                        {e.details.map((d) => (
                          <li key={d}>
                            <Text.Body
                              as="span"
                              size="sm"
                              className="opacity-80"
                            >
                              {d}
                            </Text.Body>
                          </li>
                        ))}
                      </ul>
                      {/* Relevant coursework pills — NITK only. */}
                      {e.coursework && e.coursework.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {e.coursework.map((c) => (
                            <span
                              key={c}
                              className="rounded-full border border-black/15 px-3 py-1"
                            >
                              <Text.Caption>{c}</Text.Caption>
                            </span>
                          ))}
                        </div>
                      )}
                      {/* Course projects — NITK only. */}
                      {e.courseProjects && e.courseProjects.length > 0 && (
                        <div className="mt-4">
                          <Text.Body size="sm" className="font-medium">
                            Course projects
                          </Text.Body>
                          <div className="mt-1.5 grid gap-1.5">
                            {e.courseProjects.map((p) => (
                              <div
                                key={p.title}
                                className="flex flex-wrap items-baseline justify-between gap-2"
                              >
                                <Text.Body size="sm">{p.title}</Text.Body>
                                <Text.Caption>{p.desc}</Text.Caption>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                {/* Certifications subsection */}
                <div className="mt-10">
                  <Text.Subheading as="h4" size="sm" className="!text-3xl">
                    Certifications
                  </Text.Subheading>
                  <div className="mt-2 grid divide-y divide-black/10">
                    {certifications.map((c) => (
                      <div
                        key={c.title}
                        className="flex flex-wrap items-baseline justify-between gap-2 py-2"
                      >
                        <a
                          href={c.href}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 underline underline-offset-4"
                        >
                          <Text.Body as="span" size="sm">
                            {c.title}
                          </Text.Body>
                          <ExternalLink size={12} aria-hidden />
                        </a>
                        <Text.Caption>
                          {c.org}
                          {c.year ? ` · ${c.year}` : ""}
                        </Text.Caption>
                      </div>
                    ))}
                  </div>
                </div>
              </Panel>
            )}

            {tab === "achievements" && (
              <Panel key="achievements" label="Achievements">
                <div className="grid divide-y divide-black/10">
                  {achievements.map((a, ai) => (
                    <div
                      key={a.title}
                      onPointerEnter={(event) => showPreview(event, { tab: "achievements", index: ai })}
                      onPointerMove={previewPoint}
                      className={`rounded-md py-4 transition-colors hover:bg-black/[0.04] ${ai === 0 ? "pt-0" : ""} ${ai === achievements.length - 1 ? "pb-0" : ""}`}
                    >
                      <div className="flex flex-wrap justify-between gap-2">
                        <Text.Body className="font-medium">{a.title}</Text.Body>
                        <Text.Caption>
                          {a.org} · {a.year}
                        </Text.Caption>
                      </div>
                      <Text.Body size="sm" className="mt-1">
                        {a.description}
                      </Text.Body>
                      {/* Project links */}
                      {a.links && a.links.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5">
                          {a.links.map((l) => (
                            <a
                              key={l.label}
                              href={l.href}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 underline underline-offset-4"
                            >
                              <Text.Body as="span" size="sm">
                                {l.label}
                              </Text.Body>
                              <ExternalLink size={12} aria-hidden />
                            </a>
                          ))}
                        </div>
                      )}
                      {/* Project images */}
                      {a.photos && a.photos.length > 0 && (
                        <div className="mt-3 grid grid-cols-3 gap-2">
                          {a.photos.map((src) => (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              key={src}
                              src={src}
                              alt={`${a.title} photo`}
                              loading="lazy"
                              className="aspect-[4/3] w-full rounded-md object-cover shadow-xl"
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </Panel>
            )}

            {tab === "skills" && (
              <Panel key="skills" label="Skills">
                <div className="grid divide-y divide-black/10">
                  {skillGroups.map((g, gi) => (
                    <div
                      key={g.title}
                      onPointerEnter={(event) => showPreview(event, { tab: "skills", index: gi })}
                      onPointerMove={previewPoint}
                      className={`rounded-md py-4 transition-colors hover:bg-black/[0.04] ${gi === 0 ? "pt-0" : ""} ${gi === skillGroups.length - 1 ? "pb-0" : ""}`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <Text.Body className="font-medium">{g.title}</Text.Body>
                        <Text.Caption>{g.blurb}</Text.Caption>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {g.skills.map((s) => (
                          <span
                            key={s}
                            className="group/skill inline-flex items-center gap-1.5 rounded-full border border-black/15 px-3 py-1"
                          >
                            {SKILL_ICONS[s] ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={`https://cdn.simpleicons.org/${SKILL_ICONS[s]}`}
                                alt=""
                                aria-hidden
                                loading="lazy"
                                draggable={false}
                                className="size-4 shrink-0 transition-transform duration-500 ease-out select-none group-hover/skill:scale-125 group-hover/skill:-rotate-6"
                              />
                            ) : (
                              <SkillMonogram skill={s} />
                            )}
                            <Text.Caption>{s}</Text.Caption>
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </Panel>
            )}
          </div>
        </div>
      </div>
      <PreviewPane
        preview={preview}
        position={previewPosition}
        tooltipRef={previewTooltipRef}
      />
    </section>
  )
}
