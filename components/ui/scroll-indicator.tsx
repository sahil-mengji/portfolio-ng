"use client"

import {
  forwardRef,
  useEffect,
  useState,
  useRef,
  useCallback,
  type ReactNode,
} from "react"
import {
  motion,
  useSpring,
  useMotionValue,
  useReducedMotion,
} from "motion/react"
import { cn } from "@/lib/utils"
import { playSfx, SFX } from "@/lib/sound"

interface Section {
  id: string
  title: ReactNode
  level: number
}

interface ScrollIndicatorProps {
  sections: Section[]
  activeIndex?: number
  onIndexChange?: (index: number) => void
  scrollRef?: React.RefObject<HTMLDivElement | null>
  scrollOffset?: number
  className?: string
}

export const ScrollIndicator = forwardRef<HTMLDivElement, ScrollIndicatorProps>(
  function ScrollIndicatorComponent(
    {
      sections,
      activeIndex: controlledIndex,
      onIndexChange,
      scrollRef: externalScrollRef,
      scrollOffset = 16,
      className,
    },
    ref
  ) {
    const [internalIndex, setInternalIndex] = useState(0)
    const [isHovered, setIsHovered] = useState(false)
    const [trackHeight, setTrackHeight] = useState(0)
    const trackRef = useRef<HTMLDivElement>(null)
    const reduceMotion = useReducedMotion()

    const activeIndex = controlledIndex ?? internalIndex

    const progressY = useMotionValue(0)
    const smoothY = useSpring(progressY, {
      stiffness: reduceMotion ? 1000 : 300,
      damping: reduceMotion ? 100 : 30,
    })

    const filteredSections = sections.filter(
      (s) => s.level === 2 || s.level === 3
    )
    const totalTicks = 60
    const lastTick = totalTicks - 1
    const tickY = (tick: number) => (tick / lastTick) * trackHeight
    const sectionTick = (index: number) =>
      Math.round((index / Math.max(filteredSections.length - 1, 1)) * lastTick)
    const activeTick = sectionTick(activeIndex)

    const updateHeight = useCallback(() => {
      if (trackRef.current) {
        setTrackHeight(trackRef.current.clientHeight)
      }
    }, [])

    useEffect(() => {
      updateHeight()
      window.addEventListener("resize", updateHeight)
      return () => window.removeEventListener("resize", updateHeight)
    }, [updateHeight])

    useEffect(() => {
      if (trackHeight <= 0 || filteredSections.length === 0) return
      progressY.set((activeTick / lastTick) * trackHeight)
    }, [activeTick, lastTick, trackHeight, filteredSections.length, progressY])

    const handleClick = (index: number) => {
      playSfx(SFX.tap, 0.5, true)
      if (onIndexChange) {
        onIndexChange(index)
      } else {
        setInternalIndex(index)
      }

      const container = externalScrollRef?.current
      const sectionEl = container?.querySelector(
        `[data-section-index="${index}"]`
      )
      if (container && sectionEl) {
        const top =
          sectionEl.getBoundingClientRect().top -
          container.getBoundingClientRect().top +
          container.scrollTop -
          scrollOffset
        container.scrollTo({
          top: Math.max(0, top),
          behavior: reduceMotion ? "auto" : "smooth",
        })
      }
    }

    return (
      <div ref={ref} className={cn("h-full", className)}>
        <div
          ref={trackRef}
          className="relative h-full"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <div className="absolute inset-0">
            {Array.from({ length: totalTicks }).map((_, i) => {
              const y = tickY(i)
              const isMajor = i % 5 === 0
              const isPast = i <= activeTick

              return (
                <div
                  key={i}
                  className="absolute inset-e-0 flex items-center"
                  style={{ top: `${y}px` }}
                >
                  <div
                    className={cn(
                      "ease h-px transition-colors duration-150 motion-reduce:transition-none",
                      isMajor ? "w-3" : "w-1.5",
                      isPast
                        ? "bg-(--color-foreground)"
                        : isMajor
                          ? "bg-(--color-foreground)/50"
                          : "bg-(--color-foreground)/25"
                    )}
                  />
                </div>
              )
            })}

            {filteredSections.map((section, i) => {
              const y = tickY(sectionTick(i))
              const isActive = i === activeIndex

              return (
                <div key={section.id}>
                  <div
                    className={cn(
                      "ease absolute inset-e-0 h-px transition-colors duration-150 motion-reduce:transition-none",
                      section.level === 2 ? "w-4" : "w-3",
                      isActive
                        ? "bg-(--color-accent)"
                        : "bg-(--color-foreground)/60"
                    )}
                    style={{ top: `${y}px` }}
                  />

                  <div
                    className={cn(
                      "absolute flex items-center",
                      reduceMotion
                        ? ""
                        : "transition-[opacity,translate] duration-200 ease-out",
                      isHovered
                        ? "translate-x-0 opacity-100"
                        : "translate-x-2 opacity-0"
                    )}
                    style={{
                      top: `${y - 7}px`,
                      insetInlineEnd: "20px",
                      transitionDelay: isHovered ? `${i * 35}ms` : "0ms",
                    }}
                  >
                    <button
                      type="button"
                      onMouseEnter={() => playSfx(SFX.tap, 0.15, true)}
                      onClick={() => handleClick(i)}
                      className={cn(
                        "cursor-pointer rounded-md border-0 bg-transparent p-0 font-mono text-[11px] tracking-wider whitespace-nowrap uppercase",
                        "ease transition-colors duration-150 motion-reduce:transition-none",
                        "focus-visible:ring-1 focus-visible:ring-(--color-accent) focus-visible:ring-offset-1 focus-visible:ring-offset-(--color-background) focus-visible:outline-none",
                        isActive
                          ? "text-(--color-accent)"
                          : "text-(--color-muted-foreground) hover:text-(--color-foreground)"
                      )}
                    >
                      {section.title}
                    </button>
                  </div>
                </div>
              )
            })}

            <motion.div
              className="absolute inset-e-0 top-0 z-20"
              style={{ y: smoothY }}
            >
              <div className="h-px w-4 bg-(--color-accent)" />
              <div
                className={cn(
                  "ease absolute -inset-s-8 top-0 -translate-y-1/2 transition-opacity duration-150 motion-reduce:transition-none",
                  isHovered ? "opacity-0" : "opacity-100"
                )}
              >
                <span className="font-mono text-[10px] text-(--color-accent) tabular-nums">
                  {filteredSections.length > 0
                    ? `${activeIndex + 1}/${filteredSections.length}`
                    : "0/0"}
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    )
  }
)
