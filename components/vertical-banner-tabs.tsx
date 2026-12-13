"use client"

import { useEffect, useRef, useState, useId } from "react"
import { createPortal } from "react-dom"
import Image from "next/image"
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

const TAB_COLORS = {
  work: "#A0355C",
  education: "#E4FF9A",
  achievements: "#94B7E3",
  skills: "#DE7A2E",
} as const

const FOLDER_SPRING = {
  type: "spring" as const,
  stiffness: 300,
  damping: 30,
  mass: 0.85,
}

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

const TAB_COUNT: Record<TabId, number> = {
  work: workExperience.length,
  education: education.length,
  achievements: achievements.length,
  skills: skillGroups.reduce((n, g) => n + g.skills.length, 0),
}

type TabId = (typeof TABS)[number]["id"]
type Preview = { tab: TabId; index: number } | null

const BOARD_POOL = [
  "/thanos/thanos_idle.png",
  "/thanos/thanos_snap.png",
  "/thanos/thanos_time.png",
  "/clouds/cloud-1.png",
  "/clouds/cloud-2.png",
  "/clouds/cloud-3.png",
  "/profile.jpg",
]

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
          decoding="async"
          className={`${layout[i]} h-auto w-full rounded-md object-cover shadow-xl`}
        />
      ))}
    </div>
  )
}

function WorkPreview({ w, index }: { w: WorkExp; index: number }) {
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
          <span className="truncate text-right text-xs font-medium">
            {title}
          </span>
        </header>
        <div className="flex h-[170px] items-center justify-center overflow-hidden p-3">
          {preview.tab === "work" ? (
            <WorkPreview
              w={workExperience[preview.index]}
              index={preview.index}
            />
          ) : preview.tab === "education" ? (
            <EducationPreview
              e={education[preview.index]}
              index={preview.index}
            />
          ) : preview.tab === "achievements" ? (
            <AchievementPreview
              a={achievements[preview.index]}
              index={preview.index}
            />
          ) : (
            <SkillsPreview index={preview.index} />
          )}
        </div>
      </motion.div>
    </AnimatePresence>,
    document.body
  )
}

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
          width={32}
          height={32}
          decoding="async"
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
  id,
  labelledBy,
}: {
  children: React.ReactNode
  label: string
  id: string
  labelledBy: string
}) {
  return (
    <div
      id={id}
      role="tabpanel"
      aria-label={label}
      aria-labelledby={labelledBy}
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
  const [hoveredTab, setHoveredTab] = useState<TabId | null>(null)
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
    // Hover previews are a fine-pointer affordance: on touch they would
    // pop over the content mid-scroll and chase the finger for nothing.
    if (event.pointerType === "touch") return
    const width = Math.min(300, window.innerWidth - 24)
    const left = Math.max(
      12,
      Math.min(window.innerWidth - width - 12, event.clientX + 18)
    )
    const top = Math.max(
      12,
      Math.min(window.innerHeight - 250, event.clientY + 18)
    )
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
          left:
            Number.parseFloat(tooltip.style.left) ||
            previewCurrentRef.current.left,
          top:
            Number.parseFloat(tooltip.style.top) ||
            previewCurrentRef.current.top,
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

  const activeIndex = TABS.findIndex((t) => t.id === tab)

  return (
    <section
      ref={sectionRef}
      data-ruler-section
      data-ruler-label="Index"
      data-ruler-type="decision"
      data-ruler-preview="Tabbed highlights"
      className="pointer-events-none relative left-1/2 z-[121] w-screen max-w-[100vw] -translate-x-1/2 overflow-x-clip pt-0 pb-0"
    >
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <defs>
          <clipPath id={tabClipId} clipPathUnits="objectBoundingBox">
            <path d="M.10 .13 L.84 .035 Q.96 .02 1 0 L1 1 Q.96 .98 .84 .965 L.10 .87 Q0 .855 0 .81 L0 .19 Q0 .145 .10 .13 Z" />
          </clipPath>
        </defs>
      </svg>

      <div className="pointer-events-auto flex px-0 lg:justify-end">
        <div
          role="tablist"
          aria-label="Index categories"
          aria-orientation="vertical"
          onKeyDown={onKeyDown}
          className="grid w-full min-w-0 grid-cols-1 lg:w-1/2 lg:flex-none"
        >
          {TABS.map((t, i) => {
            const active = tab === t.id
            const hovered = hoveredTab === t.id
            const distance = Math.abs(i - activeIndex)
            const stackZ = active ? 30 : 25 - distance * 3
            const shiftX = hovered ? (active ? -8 : -20) : 0
            const surfaceColor = tabColor(t.id)

            return (
              <motion.div
                key={t.id}
                animate={{ x: shiftX }}
                transition={FOLDER_SPRING}
                style={{ zIndex: stackZ, willChange: "transform" }}
                className="pointer-events-none col-start-1 row-start-1 flex min-w-0 flex-row items-stretch"
              >
                <div className="pointer-events-none sticky top-20 z-10 flex h-fit w-11 shrink-0 flex-col -space-y-2 self-start overflow-visible sm:top-24 sm:w-12 md:top-24 md:w-16 md:-space-y-3">
                  {TABS.map((slot, slotIdx) => {
                    if (slotIdx !== i) {
                      return (
                        <span
                          key={slot.id}
                          aria-hidden="true"
                          className="pointer-events-none invisible flex w-full shrink-0 flex-col items-center justify-center gap-1 px-1 py-4 text-sm whitespace-nowrap md:gap-1.5 md:px-0 md:py-8 md:whitespace-normal"
                        >
                          <span className="rotate-180 font-heading text-base font-medium [writing-mode:vertical-rl] sm:text-lg md:text-3xl">
                            {slot.label}
                          </span>
                        </span>
                      )
                    }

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
                        onPointerEnter={() => setHoveredTab(t.id)}
                        onPointerLeave={() =>
                          setHoveredTab((curr) => (curr === t.id ? null : curr))
                        }
                        onFocus={() => setHoveredTab(t.id)}
                        onBlur={() =>
                          setHoveredTab((curr) => (curr === t.id ? null : curr))
                        }
                        className="paper-grain pointer-events-auto relative -mr-1.5 flex w-[calc(100%+6px)] shrink-0 cursor-pointer touch-manipulation flex-col items-center justify-center gap-1 rounded-none border-0 py-4 pr-2.5 pl-1 text-sm whitespace-nowrap md:gap-1.5 md:py-8 md:pr-1.5 md:pl-0 md:whitespace-normal"
                        style={{
                          backgroundColor: surfaceColor,
                          color: readableInkOn(surfaceColor),
                          border: "none",
                          boxShadow: "none",
                          clipPath: `url(#${tabClipId})`,
                        }}
                      >
                        <span className="rotate-180 font-heading text-base font-medium [writing-mode:vertical-rl] sm:text-lg md:text-3xl">
                          {t.label}
                        </span>
                      </button>
                    )
                  })}
                </div>

                {/* Extra -mr-8 + right padding keeps the right edge sealed past 100vw
                    even when the folder translates leftward (-x) on hover. */}
                {active ? (
                  <div
                    className="paper-grain pointer-events-auto -mr-8 min-w-0 flex-1 rounded-none py-8 pr-12 pl-4 shadow-[-6px_0_20px_rgba(0,0,0,0.14)] sm:pr-16 sm:pl-8 md:py-14 md:pr-[5.5rem] md:pl-14"
                    style={panelVars(tab, surfaceColor)}
                    onMouseLeave={() => setPreview(null)}
                  >
                    <div ref={sentinelRef} aria-hidden className="h-px w-px" />
                    <div
                      className="paper-grain sticky top-0 z-10 -mr-12 mb-8 -ml-4 flex flex-wrap items-end justify-between gap-2 pt-4 pr-12 pb-7 pl-4 sm:-mr-16 sm:-ml-8 sm:pr-16 sm:pl-8 md:-mr-[5.5rem] md:-ml-14 md:pr-[5.5rem] md:pl-14"
                      style={{ backgroundColor: surfaceColor }}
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
                      <Panel
                        key="work"
                        id="vbt-panel-work"
                        labelledBy="vbt-tab-work"
                        label="Work experience"
                      >
                        <div className="grid divide-y divide-black/10">
                          {workExperience.map((w, wi) => (
                            <div
                              key={w.company}
                              onPointerEnter={(event) =>
                                showPreview(event, { tab: "work", index: wi })
                              }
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
                      <Panel
                        key="education"
                        id="vbt-panel-education"
                        labelledBy="vbt-tab-education"
                        label="Education"
                      >
                        <div className="grid divide-y divide-black/10">
                          {education.map((e, ei) => (
                            <div
                              key={e.school}
                              onPointerEnter={(event) =>
                                showPreview(event, {
                                  tab: "education",
                                  index: ei,
                                })
                              }
                              onPointerMove={previewPoint}
                              className={`rounded-md py-4 transition-colors hover:bg-black/[0.04] ${ei === 0 ? "pt-0" : ""} ${ei === education.length - 1 ? "pb-0" : ""}`}
                            >
                              <div className="flex items-center gap-3">
                                <EducationLogo
                                  logo={e.logo}
                                  school={e.school}
                                />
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
                              {e.courseProjects &&
                                e.courseProjects.length > 0 && (
                                  <div className="mt-4">
                                    <Text.Body
                                      size="sm"
                                      className="font-medium"
                                    >
                                      Course projects
                                    </Text.Body>
                                    <div className="mt-1.5 grid gap-1.5">
                                      {e.courseProjects.map((p) => (
                                        <div
                                          key={p.title}
                                          className="flex flex-wrap items-baseline justify-between gap-2"
                                        >
                                          <Text.Body size="sm">
                                            {p.title}
                                          </Text.Body>
                                          <Text.Caption>{p.desc}</Text.Caption>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                            </div>
                          ))}
                        </div>
                        <div className="mt-10">
                          <Text.Subheading
                            as="h4"
                            size="sm"
                            className="!text-3xl"
                          >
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
                      <Panel
                        key="achievements"
                        id="vbt-panel-achievements"
                        labelledBy="vbt-tab-achievements"
                        label="Achievements"
                      >
                        <div className="grid divide-y divide-black/10">
                          {achievements.map((a, ai) => (
                            <div
                              key={a.title}
                              onPointerEnter={(event) =>
                                showPreview(event, {
                                  tab: "achievements",
                                  index: ai,
                                })
                              }
                              onPointerMove={previewPoint}
                              className={`rounded-md py-4 transition-colors hover:bg-black/[0.04] ${ai === 0 ? "pt-0" : ""} ${ai === achievements.length - 1 ? "pb-0" : ""}`}
                            >
                              <div className="flex flex-wrap justify-between gap-2">
                                <Text.Body className="font-medium">
                                  {a.title}
                                </Text.Body>
                                <Text.Caption>
                                  {a.org} · {a.year}
                                </Text.Caption>
                              </div>
                              <Text.Body size="sm" className="mt-1">
                                {a.description}
                              </Text.Body>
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
                              {a.photos && a.photos.length > 0 && (
                                <div className="mt-3 grid grid-cols-3 gap-2">
                                  {a.photos.map((src) => (
                                    <Image
                                      key={src}
                                      src={src}
                                      alt={`${a.title} photo`}
                                      width={640}
                                      height={480}
                                      sizes="(max-width: 767px) 30vw, 240px"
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
                      <Panel
                        key="skills"
                        id="vbt-panel-skills"
                        labelledBy="vbt-tab-skills"
                        label="Skills"
                      >
                        <div className="grid divide-y divide-black/10">
                          {skillGroups.map((g, gi) => (
                            <div
                              key={g.title}
                              onPointerEnter={(event) =>
                                showPreview(event, { tab: "skills", index: gi })
                              }
                              onPointerMove={previewPoint}
                              className={`rounded-md py-4 transition-colors hover:bg-black/[0.04] ${gi === 0 ? "pt-0" : ""} ${gi === skillGroups.length - 1 ? "pb-0" : ""}`}
                            >
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <Text.Body className="font-medium">
                                  {g.title}
                                </Text.Body>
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
                                        decoding="async"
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
                ) : (
                  <div
                    aria-hidden="true"
                    className="paper-grain -mr-8 min-w-0 flex-1 rounded-none shadow-[-4px_0_16px_rgba(0,0,0,0.14)]"
                    style={{ backgroundColor: surfaceColor }}
                  />
                )}
              </motion.div>
            )
          })}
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
