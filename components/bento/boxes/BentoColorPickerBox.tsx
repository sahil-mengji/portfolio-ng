"use client"

import React, {
  useState,
  useRef,
  useEffect,
  useMemo,
  type PointerEvent as ReactPointerEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react"
import { Dices, Copy, Check, RotateCcw } from "lucide-react"
import { Wheel, hexToHsva, hsvaToHex, type HsvaColor } from "@uiw/react-color"
import { HomeBox } from "@/components/bento/HomeBox"
import { useThemeColorContext } from "@/components/theme-provider"
import { harmonize, type ColorHarmony } from "@/lib/color-harmony"
import { generateColorPalette, readableInkOn } from "@/lib/color-utils"

// ============================================================================
// 1. TYPES, CONSTANTS & COLOR UTILITIES
// ============================================================================

const HARMONY_OPTIONS: { id: ColorHarmony; label: string; tip: string }[] = [
  { id: "analogous", label: "Analogous", tip: "Analogous" },
  { id: "complementary", label: "Complement", tip: "Complementary" },
  { id: "split-complementary", label: "Split", tip: "Split complementary" },
  { id: "triadic", label: "Triadic", tip: "Triadic" },
]

const PRESETS = [
  { name: "Pearl", colors: ["#e8e3db", "#a3b4a0", "#b397ae"] },
  { name: "Rose", colors: ["#eeb9c5", "#c88870", "#906ca9"] },
  { name: "Dusk", colors: ["#b7a2db", "#e97fb7", "#efac85"] },
  { name: "Citrus", colors: ["#e9df84", "#8fc58e", "#c88e69"] },
  { name: "Lagoon", colors: ["#90d4ba", "#63acdc", "#9e86d4"] },
  { name: "Orbit", colors: ["#98b4e8", "#b495d6", "#df92a8"] },
  { name: "Graphite", colors: ["#25272d", "#8589ae", "#ac91bf"] },
]

const TONE_NAMES = ["Page", "Cards", "Accent"]

const clamp = (val: number, min: number, max: number) =>
  Math.max(min, Math.min(max, val))

// ============================================================================
// 2. SVG RADIAL GEOMETRY & ZERO-BOUNCE INTERPOLATION
// ============================================================================

const degToRad = (deg: number) => ((deg - 90) * Math.PI) / 180

const polarToCartesian = (
  cx: number,
  cy: number,
  r: number,
  angleInDegrees: number
) => {
  const rad = degToRad(angleInDegrees)
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  }
}

function createCurvedPillPath(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startAngle: number,
  endAngle: number
) {
  const rMid = (rInner + rOuter) / 2
  const halfThick = (rOuter - rInner) / 2
  const capAngle = (halfThick / rMid) * (180 / Math.PI)

  let a1 = startAngle + capAngle
  let a2 = endAngle - capAngle

  if (a2 <= a1) {
    const mid = (startAngle + endAngle) / 2
    a1 = mid - 0.1
    a2 = mid + 0.1
  }

  const p1 = polarToCartesian(cx, cy, rOuter, a1)
  const p2 = polarToCartesian(cx, cy, rOuter, a2)
  const p3 = polarToCartesian(cx, cy, rInner, a2)
  const p4 = polarToCartesian(cx, cy, rInner, a1)

  const largeArc = a2 - a1 > 180 ? 1 : 0

  return [
    `M ${p1.x} ${p1.y}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${p2.x} ${p2.y}`,
    `A ${halfThick} ${halfThick} 0 0 1 ${p3.x} ${p3.y}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 0 ${p4.x} ${p4.y}`,
    `A ${halfThick} ${halfThick} 0 0 1 ${p1.x} ${p1.y}`,
    "Z",
  ].join(" ")
}

function createTextArcPath(
  cx: number,
  cy: number,
  rMid: number,
  startAngle: number,
  endAngle: number,
  padDeg = 5
) {
  const a1 = startAngle + padDeg
  const a2 = endAngle - padDeg
  const midAngle = (a1 + a2) / 2
  const normMid = ((midAngle % 360) + 360) % 360

  const isBottom = normMid > 92 && normMid < 268
  const largeArc = Math.abs(a2 - a1) > 180 ? 1 : 0

  if (isBottom) {
    const start = polarToCartesian(cx, cy, rMid, a2)
    const end = polarToCartesian(cx, cy, rMid, a1)
    return {
      d: `M ${start.x} ${start.y} A ${rMid} ${rMid} 0 ${largeArc} 0 ${end.x} ${end.y}`,
      isBottom: true,
    }
  } else {
    const start = polarToCartesian(cx, cy, rMid, a1)
    const end = polarToCartesian(cx, cy, rMid, a2)
    return {
      d: `M ${start.x} ${start.y} A ${rMid} ${rMid} 0 ${largeArc} 1 ${end.x} ${end.y}`,
      isBottom: false,
    }
  }
}

function useAnimatedValue(target: number, speed = 0.24) {
  const [current, setCurrent] = useState(target)
  const stateRef = useRef({ val: target, target })
  stateRef.current.target = target

  useEffect(() => {
    let raf = 0
    const tick = () => {
      const s = stateRef.current
      const diff = s.target - s.val
      s.val += diff * speed

      if (Math.abs(diff) < 0.03) {
        s.val = s.target
        setCurrent(s.target)
        return
      }
      setCurrent(s.val)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, speed])

  return current
}

// One rAF loop and one render per frame for all picker layout springs.
function useAnimatedValues(targets: number[], speed = 0.24) {
  const [current, setCurrent] = useState(targets)
  const stateRef = useRef({ vals: targets.slice(), targets })
  stateRef.current.targets = targets
  const key = targets.join(",")

  useEffect(() => {
    let raf = 0
    const start = () => {
      const s = stateRef.current
      let moving = false
      let changed = false
      for (let i = 0; i < s.targets.length; i++) {
        const diff = s.targets[i] - s.vals[i]
        if (Math.abs(diff) >= 0.03) {
          s.vals[i] += diff * speed
          if (Math.abs(s.targets[i] - s.vals[i]) < 0.03) {
            s.vals[i] = s.targets[i]
          } else moving = true
          changed = true
        } else if (s.vals[i] !== s.targets[i]) {
          s.vals[i] = s.targets[i]
          changed = true
        }
      }
      if (changed) setCurrent(s.vals.slice())
      if (moving) raf = requestAnimationFrame(start)
      else raf = 0
    }
    raf = requestAnimationFrame(start)
    return () => cancelAnimationFrame(raf)
  }, [key, speed])

  return current
}

// ============================================================================
// 4. RADIAL ARC WIDGET SUB-COMPONENTS
// ============================================================================

interface CurvedSliderProps {
  id: string
  cx: number
  cy: number
  rInner: number
  rOuter: number
  startAngle: number
  endAngle: number
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  decimals?: number
  accentHex?: string
  onChange: (val: number) => void
  onCommit?: () => void
  onHoverChange?: (hovered: boolean) => void
  dimmed?: boolean
}

const CurvedSlider: React.FC<CurvedSliderProps> = ({
  id,
  cx,
  cy,
  rInner,
  rOuter,
  startAngle,
  endAngle,
  label,
  value,
  min,
  max,
  step = 1,
  unit = "%",
  accentHex,
  onChange,
  onCommit,
  onHoverChange,
  dimmed = false,
}) => {
  const [isDragging, setIsDragging] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const svgRef = useRef<SVGGElement>(null)

  const rMid = (rInner + rOuter) / 2
  const ratio = Math.max(0, Math.min(1, (value - min) / (max - min)))
  const span = endAngle - startAngle

  const { d: textPathD, isBottom } = useMemo(
    () => createTextArcPath(cx, cy, rMid, startAngle, endAngle, 6),
    [cx, cy, rMid, startAngle, endAngle]
  )

  const minFillSpan = ((rOuter - rInner) / rMid) * (180 / Math.PI)
  const fillSpan = minFillSpan + ratio * Math.max(0, span - minFillSpan)

  const fillStart = isBottom ? endAngle - fillSpan : startAngle
  const fillEnd = isBottom ? endAngle : startAngle + fillSpan

  const trackPath = useMemo(
    () => createCurvedPillPath(cx, cy, rInner, rOuter, startAngle, endAngle),
    [cx, cy, rInner, rOuter, startAngle, endAngle]
  )

  const fillPath = useMemo(
    () =>
      createCurvedPillPath(
        cx,
        cy,
        rInner + 1.5,
        rOuter - 1.5,
        fillStart,
        fillEnd
      ),
    [cx, cy, rInner, rOuter, fillStart, fillEnd]
  )

  const dialAngle = isBottom ? endAngle - 8.5 : startAngle + 8.5
  const dialPos = polarToCartesian(cx, cy, rMid, dialAngle)
  const dialRot = isBottom ? dialAngle + 180 : dialAngle
  const isBrightness = id === "brightness"
  const dialRadius = 5.5
  const dialSweep = ratio * 359.9
  const dialStart = polarToCartesian(dialPos.x, dialPos.y, dialRadius, 0)
  const dialEnd = polarToCartesian(dialPos.x, dialPos.y, dialRadius, dialSweep)
  const dialLargeArc = dialSweep > 180 ? 1 : 0
  const dialArcPath =
    ratio <= 0.01
      ? ""
      : `M ${dialStart.x} ${dialStart.y} A ${dialRadius} ${dialRadius} 0 ${dialLargeArc} 1 ${dialEnd.x} ${dialEnd.y}`

  const updateFromPointer = (clientX: number, clientY: number) => {
    const svgEl = svgRef.current?.ownerSVGElement
    if (!svgEl) return
    const rect = svgEl.getBoundingClientRect()
    const viewBox = svgEl.viewBox.baseVal
    const px = ((clientX - rect.left) / rect.width) * viewBox.width
    const py = ((clientY - rect.top) / rect.height) * viewBox.height

    let angle = (Math.atan2(py - cy, px - cx) * 180) / Math.PI + 90
    const segMid = (startAngle + endAngle) / 2
    while (angle - segMid > 180) angle -= 360
    while (angle - segMid < -180) angle += 360

    let t = (angle - (startAngle + 4)) / (endAngle - startAngle - 8)
    if (isBottom) t = 1 - t
    t = Math.max(0, Math.min(1, t))

    const raw = min + t * (max - min)
    const stepped = Math.round(raw / step) * step
    const clamped = Math.max(min, Math.min(max, stepped))
    onChange(clamped)
  }

  useEffect(() => {
    if (!isDragging) return
    const handleMove = (e: globalThis.PointerEvent) => {
      e.preventDefault()
      updateFromPointer(e.clientX, e.clientY)
    }
    const handleUp = () => {
      setIsDragging(false)
      onCommit?.()
    }

    window.addEventListener("pointermove", handleMove)
    window.addEventListener("pointerup", handleUp)
    return () => {
      window.removeEventListener("pointermove", handleMove)
      window.removeEventListener("pointerup", handleUp)
    }
  }, [isDragging, startAngle, endAngle, isBottom])

  if (span < 12) return null

  return (
    <g
      ref={svgRef}
      className={`select-none ${dimmed ? "opacity-30" : "opacity-100"}`}
      style={{
        cursor: "ew-resize",
        transition: "opacity 0.25s ease",
      }}
      onPointerDown={(e) => {
        e.stopPropagation()
        setIsDragging(true)
        updateFromPointer(e.clientX, e.clientY)
      }}
      onPointerEnter={() => {
        setIsHovered(true)
        onHoverChange?.(true)
      }}
      onPointerLeave={() => {
        setIsHovered(false)
        onHoverChange?.(false)
      }}
    >
      <defs>
        <path id={`bento-text-${id}`} d={textPathD} />
        <clipPath id={`bento-clip-${id}`}>
          <path d={trackPath} />
        </clipPath>
      </defs>

      <path
        d={trackPath}
        fill="#FFFFFF"
        fillOpacity="0.96"
        stroke={isDragging || isHovered ? "#71717A" : "#E4E4E7"}
        strokeWidth={isDragging ? "1.6" : "1.25"}
        style={{
          filter: isDragging
            ? "drop-shadow(0px 6px 14px rgba(0,0,0,0.12))"
            : isHovered
              ? "drop-shadow(0px 4px 10px rgba(0,0,0,0.08))"
              : "drop-shadow(0px 2px 5px rgba(0,0,0,0.05))",
          transition: "stroke 0.2s ease, filter 0.2s ease",
        }}
      />

      {ratio > 0.005 && (
        <g clipPath={`url(#bento-clip-${id})`}>
          <path
            d={fillPath}
            fill={accentHex || "#D4D4D8"}
            fillOpacity={accentHex ? (isDragging ? "0.34" : "0.24") : "0.85"}
          />
        </g>
      )}

      <text
        dy="3.5"
        fill="#71717A"
        fontSize="10.5"
        fontWeight="500"
        letterSpacing="0.01em"
      >
        <textPath
          href={`#bento-text-${id}`}
          startOffset={isBrightness ? "18%" : "16%"}
          textAnchor="start"
        >
          {label}
        </textPath>
      </text>

      <text
        dy="3.5"
        fill="#27272A"
        fontSize="10.5"
        fontWeight="600"
        letterSpacing="0.01em"
      >
        <textPath href={`#bento-text-${id}`} startOffset="94%" textAnchor="end">
          {Math.round(value)}
          {unit}
        </textPath>
      </text>

      {isBrightness ? (
        <g
          transform={`translate(${dialPos.x}, ${dialPos.y}) rotate(${dialRot})`}
        >
          <circle
            cx="0"
            cy="0"
            r={2.4 + ratio * 1.1}
            fill={ratio > 0.25 ? "#3F3F46" : "none"}
            stroke="#3F3F46"
            strokeWidth="1.4"
          />
          {Array.from({ length: 8 }).map((_, i) => {
            const rad = (i * 45 * Math.PI) / 180
            const r1 = 4.4
            const r2 = 5.4 + ratio * 1.4
            return (
              <line
                key={i}
                x1={Math.cos(rad) * r1}
                y1={Math.sin(rad) * r1}
                x2={Math.cos(rad) * r2}
                y2={Math.sin(rad) * r2}
                stroke="#3F3F46"
                strokeWidth="1.35"
                strokeLinecap="round"
                strokeOpacity={0.28 + ratio * 0.72}
              />
            )
          })}
        </g>
      ) : (
        ratio > 0.01 && (
          <path
            d={dialArcPath}
            fill="none"
            stroke="#3F3F46"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        )
      )}
    </g>
  )
}

interface CurvedSegmentedControlProps {
  idPrefix: string
  cx: number
  cy: number
  rInner: number
  rOuter: number
  startAngle: number
  endAngle: number
  options: { id: string; label: string; tip?: string }[]
  selected: string
  onSelect: (id: string) => void
  onHoverChange?: (hovered: boolean) => void
  onOptionHover?: (tip: string | null, x?: number, y?: number) => void
  outerHeader?: string
  dimmed?: boolean
}

const CurvedSegmentedControl: React.FC<CurvedSegmentedControlProps> = ({
  idPrefix,
  cx,
  cy,
  rInner,
  rOuter,
  startAngle,
  endAngle,
  options,
  selected,
  onSelect,
  onHoverChange,
  onOptionHover,
  outerHeader,
  dimmed = false,
}) => {
  const [hovered, setHovered] = useState(false)
  const rMid = (rInner + rOuter) / 2
  const span = (endAngle - startAngle) / options.length
  const midControlAngle = ((((startAngle + endAngle) / 2) % 360) + 360) % 360
  const isControlBottom = midControlAngle > 92 && midControlAngle < 268

  const orderedOptions = useMemo(() => {
    return isControlBottom ? [...options].reverse() : options
  }, [options, isControlBottom])

  const targetIndex = Math.max(
    0,
    orderedOptions.findIndex((o) => o.id === selected)
  )
  const animatedIndex = useAnimatedValue(targetIndex, 0.26)

  const activePillStart = startAngle + animatedIndex * span + 0.6
  const activePillEnd = activePillStart + span - 1.2
  const activePillPath = useMemo(
    () =>
      createCurvedPillPath(
        cx,
        cy,
        rInner,
        rOuter,
        activePillStart,
        activePillEnd
      ),
    [cx, cy, rInner, rOuter, activePillStart, activePillEnd]
  )

  const containerPath = useMemo(
    () =>
      createCurvedPillPath(
        cx,
        cy,
        rInner - 2.5,
        rOuter + 2.5,
        startAngle - 1.5,
        endAngle + 1.5
      ),
    [cx, cy, rInner, rOuter, startAngle, endAngle]
  )

  const headerPath = useMemo(() => {
    if (!outerHeader) return null
    const mid = (startAngle + endAngle) / 2
    return createTextArcPath(cx, cy, rOuter + 11, mid - 28, mid + 28, 0).d
  }, [cx, cy, rOuter, startAngle, endAngle, outerHeader])

  return (
    <g
      onPointerEnter={() => {
        setHovered(true)
        onHoverChange?.(true)
      }}
      onPointerLeave={() => {
        setHovered(false)
        onHoverChange?.(false)
        onOptionHover?.(null)
      }}
      className={`select-none ${dimmed ? "opacity-30" : "opacity-100"}`}
      style={{
        transition: "opacity 0.25s ease",
      }}
    >
      {outerHeader && headerPath && (
        <>
          <defs>
            <path id={`${idPrefix}-header`} d={headerPath} />
          </defs>
          <text
            fill="#71717A"
            fontSize="9.5"
            fontWeight="500"
            letterSpacing="0.02em"
          >
            <textPath
              href={`#${idPrefix}-header`}
              startOffset="50%"
              textAnchor="middle"
            >
              {outerHeader}
            </textPath>
          </text>
        </>
      )}

      <path
        d={containerPath}
        fill="#FFFFFF"
        fillOpacity="0.92"
        stroke={hovered ? "#A1A1AA" : "#E4E4E7"}
        strokeWidth="1.2"
        style={{
          filter: "drop-shadow(0px 2px 6px rgba(0,0,0,0.06))",
          transition: "stroke 0.2s ease",
        }}
      />

      <path
        d={activePillPath}
        fill="#27272A"
        style={{
          filter: "drop-shadow(0px 2px 6px rgba(0,0,0,0.16))",
        }}
      />

      {orderedOptions.map((opt, idx) => {
        const segStart = startAngle + idx * span
        const segEnd = segStart + span
        const segMid = (segStart + segEnd) / 2
        const isSelected = selected === opt.id
        const hitPath = createCurvedPillPath(
          cx,
          cy,
          rInner,
          rOuter,
          segStart + 0.5,
          segEnd - 0.5
        )

        const iconPos = polarToCartesian(cx, cy, rMid, segMid)
        const iconRot = isControlBottom ? segMid + 180 : segMid
        const iconStroke = isSelected ? "#FFFFFF" : "#52525B"
        const iconFill = isSelected ? "#FFFFFF" : "#52525B"
        const tip = opt.tip ?? opt.label

        return (
          <g
            key={opt.id}
            role="button"
            aria-label={tip}
            aria-pressed={isSelected}
            onClick={(e) => {
              e.stopPropagation()
              onSelect(opt.id)
            }}
            onPointerEnter={(e) => onOptionHover?.(tip, e.clientX, e.clientY)}
            onPointerMove={(e) => onOptionHover?.(tip, e.clientX, e.clientY)}
            onPointerLeave={() => onOptionHover?.(null)}
            className="group cursor-pointer"
          >
            <path
              d={hitPath}
              fill={isSelected ? "transparent" : "#E4E4E7"}
              opacity={isSelected ? 1 : 0}
              className="transition-opacity duration-150 group-hover:opacity-65"
            />

            <g
              transform={`translate(${iconPos.x}, ${iconPos.y}) rotate(${iconRot}) scale(1.9)`}
              style={{ transition: "opacity 0.2s ease" }}
            >
              <circle
                cx="0"
                cy="0"
                r="4.5"
                fill="none"
                stroke={iconStroke}
                strokeWidth="0.9"
                strokeOpacity="0.45"
              />
              {opt.label === "Mono" && (
                <circle cx="0" cy="-4.5" r="1.6" fill={iconFill} />
              )}
              {opt.label === "Analogous" && (
                <>
                  <circle cx="-2.4" cy="-3.8" r="1.35" fill={iconFill} />
                  <circle cx="0" cy="-4.5" r="1.45" fill={iconFill} />
                  <circle cx="2.4" cy="-3.8" r="1.35" fill={iconFill} />
                </>
              )}
              {opt.label === "Complement" && (
                <>
                  <line
                    x1="0"
                    y1="-4.5"
                    x2="0"
                    y2="4.5"
                    stroke={iconStroke}
                    strokeWidth="1"
                  />
                  <circle cx="0" cy="-4.5" r="1.45" fill={iconFill} />
                  <circle cx="0" cy="4.5" r="1.45" fill={iconFill} />
                </>
              )}
              {opt.label === "Split" && (
                <>
                  <path
                    d="M 0 -4.5 L -3.6 2.8 M 0 -4.5 L 3.6 2.8"
                    stroke={iconStroke}
                    strokeWidth="0.95"
                    fill="none"
                  />
                  <circle cx="0" cy="-4.5" r="1.4" fill={iconFill} />
                  <circle cx="-3.6" cy="2.8" r="1.3" fill={iconFill} />
                  <circle cx="3.6" cy="2.8" r="1.3" fill={iconFill} />
                </>
              )}
              {opt.label === "Triadic" && (
                <>
                  <polygon
                    points="0,-4.5 3.9,2.25 -3.9,2.25"
                    fill="none"
                    stroke={iconStroke}
                    strokeWidth="0.95"
                  />
                  <circle cx="0" cy="-4.5" r="1.3" fill={iconFill} />
                  <circle cx="3.9" cy="2.25" r="1.3" fill={iconFill} />
                  <circle cx="-3.9" cy="2.25" r="1.3" fill={iconFill} />
                </>
              )}
            </g>
          </g>
        )
      })}
    </g>
  )
}

interface CurvedActionPillProps {
  id: string
  cx: number
  cy: number
  rInner: number
  rOuter: number
  startAngle: number
  endAngle: number
  label?: string
  labelSize?: number
  active?: boolean
  disabled?: boolean
  hasChevron?: boolean
  chevronOpen?: boolean
  swatchColors?: string[]
  swatchOnly?: boolean
  onClick?: () => void
  onHoverChange?: (hovered: boolean) => void
  dimmed?: boolean
}

const CurvedActionPill: React.FC<CurvedActionPillProps> = ({
  id,
  cx,
  cy,
  rInner,
  rOuter,
  startAngle,
  endAngle,
  label = "",
  labelSize = 11,
  active = false,
  disabled = false,
  hasChevron = false,
  chevronOpen = false,
  swatchColors,
  swatchOnly = false,
  onClick,
  onHoverChange,
  dimmed = false,
}) => {
  const [hovered, setHovered] = useState(false)

  const rMid = (rInner + rOuter) / 2
  const pillThick = rOuter - rInner
  const span = endAngle - startAngle
  const pillPath = useMemo(
    () => createCurvedPillPath(cx, cy, rInner, rOuter, startAngle, endAngle),
    [cx, cy, rInner, rOuter, startAngle, endAngle]
  )
  const { d: textD } = useMemo(
    () => createTextArcPath(cx, cy, rMid, startAngle, endAngle, 1.5),
    [cx, cy, rMid, startAngle, endAngle]
  )

  const midAngle = (startAngle + endAngle) / 2
  const maxDotRadius = Math.max(4, pillThick / 2 - 2.6)
  const colorsList = swatchColors ?? []
  const overlapStepDeg = ((maxDotRadius * 0.92) / rMid) * (180 / Math.PI)
  const firstDotAngle = swatchOnly
    ? midAngle
    : startAngle + ((maxDotRadius + 2.5) / rMid) * (180 / Math.PI)

  const chevronAngle = midAngle + (15.5 / rMid) * (180 / Math.PI)
  const chevronPos = polarToCartesian(cx, cy, rMid, chevronAngle)
  const showChevron = hasChevron && (hovered || chevronOpen)

  if (span < 4) return null

  return (
    <g
      onPointerEnter={() => {
        if (!disabled) {
          setHovered(true)
          onHoverChange?.(true)
        }
      }}
      onPointerLeave={() => {
        setHovered(false)
        onHoverChange?.(false)
      }}
      onClick={(e) => {
        e.stopPropagation()
        if (!disabled) onClick?.()
      }}
      className={`group select-none ${
        disabled ? "cursor-not-allowed opacity-35" : "cursor-pointer"
      } ${dimmed ? "opacity-30" : ""}`}
      style={{
        transition: "opacity 0.22s ease",
      }}
    >
      <defs>
        <path id={`bento-action-${id}`} d={textD} />
      </defs>

      <path
        d={pillPath}
        fill={active ? "#3F3F46" : "#FFFFFF"}
        fillOpacity="0.96"
        stroke={active ? "#3F3F46" : hovered ? "#A1A1AA" : "#E4E4E7"}
        strokeWidth="1.25"
        style={{
          filter: hovered
            ? "drop-shadow(0px 4px 10px rgba(0,0,0,0.09))"
            : "drop-shadow(0px 2px 5px rgba(0,0,0,0.05))",
          transition: "fill 0.2s ease, stroke 0.2s ease, filter 0.2s ease",
        }}
      />

      {!active && !disabled && (
        <path
          d={pillPath}
          fill="#F4F4F5"
          opacity="0"
          className="transition-opacity duration-150 group-hover:opacity-75"
        />
      )}

      {!swatchOnly && label && (
        <text
          dy={labelSize * 0.345}
          fill={active ? "#FFFFFF" : "#3F3F46"}
          fontSize={labelSize}
          fontWeight={labelSize > 12 ? 700 : 600}
        >
          <textPath
            href={`#bento-action-${id}`}
            startOffset={
              colorsList.length > 0
                ? colorsList.length === 1
                  ? "68%"
                  : colorsList.length === 2
                    ? "75%"
                    : "80%"
                : showChevron
                  ? "41%"
                  : "50%"
            }
            textAnchor="middle"
          >
            {label}
          </textPath>
        </text>
      )}

      {showChevron && (
        <g
          transform={`translate(${chevronPos.x}, ${chevronPos.y}) rotate(${chevronAngle})`}
        >
          <g
            style={{
              transform: chevronOpen ? "rotate(180deg)" : "rotate(0deg)",
              transition: "transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <path
              d="M -3 -1.4 L 0 1.6 L 3 -1.4"
              fill="none"
              stroke={active ? "#FFFFFF" : "#3F3F46"}
              strokeWidth="1.65"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>
      )}

      {colorsList.map((hex, i) => {
        const dotAngle = firstDotAngle + i * overlapStepDeg
        const pos = polarToCartesian(cx, cy, rMid, dotAngle)
        const r = swatchOnly
          ? hovered
            ? maxDotRadius + 0.6
            : maxDotRadius - 0.4
          : Math.max(4, maxDotRadius - 1.2)
        return (
          <circle
            key={`${id}-dot-${i}`}
            cx={pos.x}
            cy={pos.y}
            r={r}
            fill={hex}
            stroke={swatchOnly ? "#E4E4E7" : active ? "#3F3F46" : "#FFFFFF"}
            strokeWidth="1.35"
            style={{
              transition: "r 0.22s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          />
        )
      })}
    </g>
  )
}

// ============================================================================
// 5. MAIN BENTO RADIAL COLOR PICKER BOX
// ============================================================================

export function BentoColorPickerBox() {
  const {
    color,
    secondaryColor,
    tertiaryColor,
    commitPalette,
    resetPalette,
    isOverridden,
  } = useThemeColorContext()

  const savedHarmony: ColorHarmony = "analogous"
  const [harmony, setHarmony] = useState<ColorHarmony>(savedHarmony)
  const [tones, setTones] = useState(() =>
    harmonize(
      hexToHsva(color),
      savedHarmony,
      tertiaryColor ? 3 : secondaryColor ? 2 : 1
    )
  )
  const [count, setCount] = useState(tertiaryColor ? 3 : secondaryColor ? 2 : 1)
  const [selected, setSelected] = useState(0)
  const [copied, setCopied] = useState(false)
  const [previewing, setPreviewing] = useState(false)
  const [wheelActive, setWheelActive] = useState(false)

  const [tuneRingOpen, setTuneRingOpen] = useState(false)
  const [presetsHovered, setPresetsHovered] = useState(false)
  const presetsCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const harmonyTipTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const harmonyTipText = useRef<string | null>(null)
  const harmonyTipPending = useRef<string | null>(null)
  const harmonyTipPos = useRef({ x: 0, y: 0 })
  const [harmonyTip, setHarmonyTip] = useState<{
    text: string
    x: number
    y: number
  } | null>(null)

  const hideHarmonyTip = () => {
    if (harmonyTipTimer.current) {
      clearTimeout(harmonyTipTimer.current)
      harmonyTipTimer.current = null
    }
    harmonyTipText.current = null
    harmonyTipPending.current = null
    setHarmonyTip(null)
  }

  const handleHarmonyOptionHover = (
    text: string | null,
    x?: number,
    y?: number
  ) => {
    if (!text) {
      hideHarmonyTip()
      return
    }
    if (x !== undefined && y !== undefined) {
      harmonyTipPos.current = { x, y }
    }
    if (harmonyTipText.current === text) {
      setHarmonyTip({
        text,
        x: harmonyTipPos.current.x,
        y: harmonyTipPos.current.y,
      })
      return
    }
    if (harmonyTipPending.current === text) return
    if (harmonyTipTimer.current) clearTimeout(harmonyTipTimer.current)
    if (harmonyTipText.current) {
      harmonyTipText.current = null
      setHarmonyTip(null)
    }
    harmonyTipPending.current = text
    harmonyTipTimer.current = setTimeout(() => {
      harmonyTipTimer.current = null
      harmonyTipPending.current = null
      harmonyTipText.current = text
      setHarmonyTip({
        text,
        x: harmonyTipPos.current.x,
        y: harmonyTipPos.current.y,
      })
    }, 1000)
  }

  const openPresetsOnHover = () => {
    if (presetsCloseTimer.current) {
      clearTimeout(presetsCloseTimer.current)
      presetsCloseTimer.current = null
    }
    setPresetsHovered(true)
    setTuneRingOpen(false)
  }

  const closePresetsWithDelay = () => {
    if (presetsCloseTimer.current) clearTimeout(presetsCloseTimer.current)
    presetsCloseTimer.current = setTimeout(() => {
      setPresetsHovered(false)
    }, 140)
  }

  useEffect(() => {
    return () => {
      if (presetsCloseTimer.current) clearTimeout(presetsCloseTimer.current)
      if (harmonyTipTimer.current) clearTimeout(harmonyTipTimer.current)
    }
  }, [])

  const [hoveredArc, setHoveredArc] = useState<
    null | "minus" | "count" | "plus" | "harmony" | "brightness" | "tune"
  >(null)

  const containerRef = useRef<HTMLDivElement>(null)
  const [boxMetrics, setBoxMetrics] = useState({ width: 420, height: 420 })

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        if (width > 0 && height > 0) {
          setBoxMetrics({ width, height })
        }
      }
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const livePalette = useMemo(
    () =>
      generateColorPalette(
        hsvaToHex(tones[0]),
        count > 1 ? hsvaToHex(tones[1]) : null,
        count > 2 ? hsvaToHex(tones[2]) : null
      ),
    [tones, count]
  )

  const wheelRef = useRef<HTMLDivElement>(null)
  const animation = useRef(0)
  const previewFrame = useRef(0)
  const pendingTone = useRef<HsvaColor | null>(null)
  const generation = useRef(0)
  const [animating, setAnimating] = useState(false)

  const cancelPendingPreview = () => {
    if (previewFrame.current) {
      cancelAnimationFrame(previewFrame.current)
      previewFrame.current = 0
    }
    pendingTone.current = null
  }

  const cancelAnimation = () => {
    generation.current++
    cancelAnimationFrame(animation.current)
    animation.current = 0
    cancelPendingPreview()
    setAnimating(false)
  }

  const flushPendingPreview = () => {
    if (previewFrame.current) {
      cancelAnimationFrame(previewFrame.current)
      previewFrame.current = 0
    }
    const tone = pendingTone.current
    pendingTone.current = null
    if (!tone) return
    const next = harmonize(tone, current.current.harmony, current.current.count)
    current.current.tones = next
    setPreviewing(true)
    setTones(next)
  }

  const drag = useRef<"wheel" | "slider" | number | null>(null)

  useEffect(() => {
    return () => {
      cancelAnimationFrame(animation.current)
      cancelAnimationFrame(previewFrame.current)
    }
  }, [])

  const current = useRef({ tones, count, selected, harmony })
  current.current = { tones, count, selected, harmony }

  const committed = useRef({ color, secondaryColor, tertiaryColor })
  committed.current = { color, secondaryColor, tertiaryColor }

  useEffect(() => {
    cancelAnimation()
    const n = tertiaryColor ? 3 : secondaryColor ? 2 : 1
    let rule = current.current.harmony
    try {
      const saved = localStorage.getItem("portfolio-color-harmony")
      if (
        saved &&
        [
          "analogous",
          "complementary",
          "split-complementary",
          "triadic",
        ].includes(saved)
      ) {
        rule = saved as ColorHarmony
      }
    } catch {}
    setHarmony(rule)
    setTones(harmonize(hexToHsva(color), rule, n))
    setPreviewing(false)
    setCount(n)
    setSelected((prev) => Math.min(prev, n - 1))
  }, [color, secondaryColor, tertiaryColor])

  const apply = (
    next?: HsvaColor[],
    n?: number,
    origin: Element | null = wheelRef.current,
    keepAnimation = false
  ) => {
    if (!keepAnimation) {
      flushPendingPreview()
      cancelAnimation()
    }
    const tonesToApply = next ?? current.current.tones
    const countToApply = n ?? current.current.count
    const colors = tonesToApply.map(hsvaToHex)
    const second = countToApply > 1 ? colors[1] : null
    const third = countToApply > 2 ? colors[2] : null
    const old = committed.current
    if (
      colors[0] !== old.color ||
      second !== old.secondaryColor ||
      third !== old.tertiaryColor
    ) {
      committed.current = {
        color: colors[0],
        secondaryColor: second,
        tertiaryColor: third,
      }
      commitPalette(colors[0], origin, second, third)
    }
  }

  const preview = (tone: HsvaColor, _index = current.current.selected) => {
    cancelAnimation()
    pendingTone.current = tone
    if (!previewFrame.current) {
      previewFrame.current = requestAnimationFrame(() => {
        previewFrame.current = 0
        flushPendingPreview()
      })
    }
  }

  const applyRef = useRef(apply)
  applyRef.current = apply

  useEffect(() => {
    const finish = () => {
      setWheelActive(false)
      if (drag.current === null) return
      drag.current = null
      applyRef.current()
    }
    window.addEventListener("pointerup", finish)
    window.addEventListener("pointercancel", finish)
    return () => {
      window.removeEventListener("pointerup", finish)
      window.removeEventListener("pointercancel", finish)
    }
  }, [])

  const randomize = (origin: Element | null) => {
    cancelAnimation()
    setPreviewing(true)
    const from = current.current.tones.map((t) => ({ ...t }))
    const n = current.current.count
    const rule = current.current.harmony

    const low = 15
    const high = 100
    const gap = 18
    const leftEnd = Math.max(low, from[0].v - gap)
    const rightStart = Math.min(high, from[0].v + gap)
    const sample = Math.random() * (leftEnd - low + high - rightStart)
    const randomBrightness =
      sample < leftEnd - low
        ? low + sample
        : rightStart + sample - (leftEnd - low)

    const target = harmonize(
      {
        ...from[0],
        h: Math.random() * 360,
        s: 55 + Math.random() * 40,
        v: randomBrightness,
      },
      rule,
      n
    )

    const token = generation.current

    const finish = () => {
      if (token !== generation.current) return
      animation.current = 0
      setAnimating(false)
      current.current.tones = target
      setTones(target)
      applyRef.current(target, n, origin)
    }

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      finish()
      return
    }

    const started = performance.now()
    const duration = 820
    setAnimating(true)
    const step = (now: number) => {
      if (token !== generation.current) return
      const t = Math.min(1, (now - started) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      const tone = from[0]
      const destination = target[0]
      const dh = ((destination.h - tone.h + 540) % 360) - 180
      const next = harmonize(
        {
          ...tone,
          h: (tone.h + dh * eased + 360) % 360,
          s: tone.s + (destination.s - tone.s) * eased,
          v: tone.v + (destination.v - tone.v) * eased,
        },
        rule,
        n
      )
      current.current.tones = next
      setTones(next)
      if (t < 1) animation.current = requestAnimationFrame(step)
      else {
        animation.current = 0
        setAnimating(false)
        current.current.tones = target
        setTones(target)
        applyRef.current(target, n, origin, true)
      }
    }
    animation.current = requestAnimationFrame(step)
  }

  const movePoint = (event: ReactPointerEvent, index: number) => {
    if (!wheelRef.current) return
    const box = wheelRef.current.getBoundingClientRect()
    const dx = event.clientX - box.left - box.width / 2
    const dy = event.clientY - box.top - box.height / 2
    preview(
      {
        ...current.current.tones[index],
        h: (180 - (Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360,
        s: Math.min(100, (Math.hypot(dx, dy) / (box.width / 2)) * 100),
      },
      index
    )
  }

  const keyPoint = (event: ReactKeyboardEvent, index: number) => {
    if (
      !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)
    )
      return
    event.preventDefault()
    const tone = { ...tones[index] }
    const step = event.shiftKey ? 10 : 2
    if (event.key === "ArrowLeft") tone.h = (tone.h - step + 360) % 360
    if (event.key === "ArrowRight") tone.h = (tone.h + step) % 360
    if (event.key === "ArrowUp") tone.s = Math.min(100, tone.s + step)
    if (event.key === "ArrowDown") tone.s = Math.max(0, tone.s - step)
    preview(tone, index)
    apply()
  }

  const changeHarmony = (rule: ColorHarmony, n = current.current.count) => {
    cancelAnimation()
    setPreviewing(true)
    try {
      localStorage.setItem("portfolio-color-harmony", rule)
    } catch {}
    const next = harmonize(current.current.tones[0], rule, n)
    setHarmony(rule)
    setCount(n)
    setSelected((prev) => Math.min(prev, n - 1))
    setTones(next)
    current.current = {
      ...current.current,
      harmony: rule,
      count: n,
      tones: next,
    }
    apply(next, n)
  }

  const changeCount = (n: number) =>
    changeHarmony(current.current.harmony, Math.min(3, Math.max(1, n)))

  const handleCopyHex = async () => {
    try {
      await navigator.clipboard.writeText(currentHex.toUpperCase())
      setCopied(true)
      setTimeout(() => setCopied(false), 1200)
    } catch {
      setCopied(false)
    }
  }

  const handleReset = (originEl: Element | null) => {
    if (!isOverridden) return
    cancelAnimation()
    setPreviewing(false)
    resetPalette(originEl)
  }

  const picked = tones[selected] || tones[0]
  const currentHex = hsvaToHex(picked)

  const minDim = Math.min(boxMetrics.width, boxMetrics.height)
  const scaleBoost = clamp(minDim / 360, 0.9, 1.9)

  const cx = 260
  const cy = 240
  const gap = 1.6
  const groupGap = 7.5
  const baseCountWidth = count === 1 ? 40 : count === 2 ? 48 : 56
  const tuneActiveOrHovered = hoveredArc === "tune" || tuneRingOpen
  const targetHubRadius = Math.round((wheelActive ? 118 : 98) * scaleBoost)
  const targetRingThickness = (wheelActive ? 30 : 44) * scaleBoost
  const targetMinusSpan =
    hoveredArc === "minus"
      ? 33
      : hoveredArc === "count" || hoveredArc === "plus"
        ? 23
        : 27
  const targetCountSpan =
    hoveredArc === "count"
      ? baseCountWidth + 8
      : hoveredArc === "minus" || hoveredArc === "plus"
        ? baseCountWidth - 3
        : baseCountWidth
  const targetPlusSpan =
    hoveredArc === "plus"
      ? 33
      : hoveredArc === "count" || hoveredArc === "minus"
        ? 23
        : 27
  const targetTuneSpan = tuneActiveOrHovered
    ? 48
    : hoveredArc === "brightness"
      ? 31
      : 34
  const targetHarmonySpan =
    (count === 1 ? 44 : count === 2 ? 72 : 112) +
    (hoveredArc === "harmony" ? 8 : hoveredArc === "brightness" ? -6 : 0)

  const [
    hubRadius,
    ringThickness,
    minusSpan,
    countSpan,
    plusSpan,
    tuneSpan,
    harmonySpan,
    tuneProgress,
    presetsProgress,
  ] = useAnimatedValues([
    targetHubRadius,
    targetRingThickness,
    targetMinusSpan,
    targetCountSpan,
    targetPlusSpan,
    targetTuneSpan,
    targetHarmonySpan,
    tuneRingOpen ? 1 : 0,
    presetsHovered ? 1 : 0,
  ])

  const wheelDiscSize = Math.max(80, Math.round(hubRadius * 2 - 4))
  const ring1Inner = hubRadius + 14
  const ring1Outer = ring1Inner + ringThickness

  const availableHarmonies = useMemo(() => {
    if (count <= 1) {
      return [
        { id: "analogous" as ColorHarmony, label: "Mono", tip: "Monochrome" },
      ]
    }
    if (count === 2) {
      return [
        {
          id: "analogous" as ColorHarmony,
          label: "Analogous",
          tip: "Analogous",
        },
        {
          id: "complementary" as ColorHarmony,
          label: "Complement",
          tip: "Complementary",
        },
      ]
    }
    return HARMONY_OPTIONS
  }, [count])

  useEffect(() => {
    if (!availableHarmonies.some((h) => h.id === harmony)) {
      changeHarmony(availableHarmonies[0].id, count)
    }
  }, [count, availableHarmonies])

  const topClusterTotal = minusSpan + gap + countSpan + gap + plusSpan
  const minusStart = -topClusterTotal / 2
  const minusEnd = minusStart + minusSpan
  const countStart = minusEnd + gap
  const countEnd = countStart + countSpan
  const plusStart = countEnd + gap
  const plusEnd = plusStart + plusSpan

  const tuneEnd = minusStart - groupGap
  const tuneStart = tuneEnd - tuneSpan
  const tuneMidAngle = (tuneStart + tuneEnd) / 2

  const harmonyStart = plusEnd + groupGap
  const harmonyEnd = harmonyStart + harmonySpan

  const brightnessStart = harmonyEnd + groupGap
  const brightnessEnd = 360 + tuneStart - gap

  const tuneArcCenter = 360 + tuneMidAngle
  const tuneHalfTotal = 56 * tuneProgress
  const hueStart = tuneArcCenter - tuneHalfTotal
  const hueEnd = tuneArcCenter - 1.2 * tuneProgress
  const satStart = tuneArcCenter + 1.2 * tuneProgress
  const satEnd = tuneArcCenter + tuneHalfTotal

  const liquidGroups = useMemo(() => {
    const padR = 0.8
    const padDeg = 0.25

    // Group 1: Top cluster (−, count, +) + Presets submenu
    const topClusterShells: string[] = []
    for (const [s, e] of [
      [minusStart, minusEnd],
      [countStart, countEnd],
      [plusStart, plusEnd],
    ] as [number, number][]) {
      if (e - s > 2) {
        topClusterShells.push(
          createCurvedPillPath(
            cx,
            cy,
            ring1Inner - padR,
            ring1Outer + padR,
            s - padDeg,
            e + padDeg
          )
        )
      }
    }
    if (presetsProgress > 0.03) {
      const r2In = ring1Outer + 5 * presetsProgress - padR
      const r2Out = ring1Outer + (5 + ringThickness) * presetsProgress + padR
      for (let idx = 0; idx < PRESETS.length; idx++) {
        const targetStart = -52.5 + idx * 15
        const startA = targetStart * presetsProgress
        const endA = startA + 13.5 * presetsProgress
        if (endA - startA > 1) {
          topClusterShells.push(
            createCurvedPillPath(
              cx,
              cy,
              r2In,
              r2Out,
              startA - padDeg,
              endA + padDeg
            )
          )
        }
      }
    }

    // Group 2: Harmony picker (separate individual group)
    const harmonyShells: string[] = []
    if (harmonyEnd - harmonyStart > 2) {
      harmonyShells.push(
        createCurvedPillPath(
          cx,
          cy,
          ring1Inner - padR,
          ring1Outer + padR,
          harmonyStart - padDeg,
          harmonyEnd + padDeg
        )
      )
    }

    // Group 3: Tune + Brightness + Tune submenu (Hue & Saturation)
    const tuneBrightnessShells: string[] = []
    for (const [s, e] of [
      [brightnessStart, brightnessEnd],
      [tuneStart, tuneEnd],
    ] as [number, number][]) {
      if (e - s > 2) {
        tuneBrightnessShells.push(
          createCurvedPillPath(
            cx,
            cy,
            ring1Inner - padR,
            ring1Outer + padR,
            s - padDeg,
            e + padDeg
          )
        )
      }
    }
    if (tuneProgress > 0.03) {
      const r2In = ring1Outer + 5 * tuneProgress - padR
      const r2Out = ring1Outer + (5 + ringThickness) * tuneProgress + padR
      if (hueEnd - hueStart > 2) {
        tuneBrightnessShells.push(
          createCurvedPillPath(
            cx,
            cy,
            r2In,
            r2Out,
            hueStart - padDeg,
            hueEnd + padDeg
          )
        )
      }
      if (satEnd - satStart > 2) {
        tuneBrightnessShells.push(
          createCurvedPillPath(
            cx,
            cy,
            r2In,
            r2Out,
            satStart - padDeg,
            satEnd + padDeg
          )
        )
      }
    }

    return [
      { id: "top-cluster", shells: topClusterShells },
      { id: "harmony-group", shells: harmonyShells },
      { id: "tune-brightness", shells: tuneBrightnessShells },
    ]
  }, [
    cx,
    cy,
    ring1Inner,
    ring1Outer,
    ringThickness,
    minusStart,
    minusEnd,
    countStart,
    countEnd,
    plusStart,
    plusEnd,
    harmonyStart,
    harmonyEnd,
    brightnessStart,
    brightnessEnd,
    tuneStart,
    tuneEnd,
    tuneProgress,
    hueStart,
    hueEnd,
    satStart,
    satEnd,
    presetsProgress,
  ])

  const hasOuterRing = tuneRingOpen || presetsHovered
  // Fit the viewBox to the live radial content: closed wheel fills almost the
  // whole SVG; outer Tune/Presets rings zoom out only while they are out.
  const contentRadius = hasOuterRing
    ? ring1Outer + 5 + ringThickness + 14
    : ring1Outer + 14
  const vbSpan = Math.max(300, Math.round(contentRadius * 2))
  const dynamicViewBox = `${cx - vbSpan / 2} ${cy - vbSpan / 2} ${vbSpan} ${vbSpan}`

  return (
    <div ref={containerRef} className="h-full w-full">
      <HomeBox
        boxKey="colorpicker"
        outerClassName="bento-colorpicker h-full w-full"
        className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden p-1"
        livePalette={previewing || isOverridden ? livePalette : undefined}
      >
        <div className="pointer-events-none absolute top-3 right-3 left-3 z-20 flex items-center justify-between">
          <button
            type="button"
            aria-label="Copy color code"
            title={`Copy ${TONE_NAMES[selected]} color (${currentHex.toUpperCase()})`}
            className="pointer-events-auto flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11px] shadow-sm transition-all duration-300 hover:scale-105 active:scale-95"
            style={{
              background: currentHex,
              color: readableInkOn(currentHex),
              borderColor: readableInkOn(currentHex),
            }}
            onClick={handleCopyHex}
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {currentHex.toUpperCase()}
          </button>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Reset theme"
              title="Reset theme"
              disabled={!isOverridden}
              data-silent-tap
              onClick={(e) => handleReset(e.currentTarget)}
              className="grid size-9 place-items-center rounded-full border bg-white/85 text-zinc-800 shadow-sm backdrop-blur-sm transition-all duration-300 hover:scale-110 active:scale-90 disabled:opacity-30"
            >
              <RotateCcw size={16} />
            </button>

            <button
              type="button"
              aria-label="Random color"
              title="Randomize colors"
              data-silent-tap
              data-random-animating={animating}
              onClick={(e) => randomize(e.currentTarget)}
              className="grid size-9 place-items-center rounded-full border bg-white/85 text-zinc-800 shadow-sm backdrop-blur-sm transition-all duration-300 hover:scale-110 active:scale-90"
              style={{
                transform: animating ? "rotate(360deg) scale(1.08)" : undefined,
              }}
            >
              <Dices size={17} />
            </button>
          </div>
        </div>

        <div
          className="relative flex h-full min-h-0 w-full flex-1 items-center justify-center"
          onClick={() => {
            if (presetsHovered) setPresetsHovered(false)
            else if (tuneRingOpen) setTuneRingOpen(false)
          }}
        >
          <svg
            viewBox={dynamicViewBox}
            preserveAspectRatio="xMidYMid meet"
            className="h-full w-full overflow-visible"
            style={{
              transition: "all 0.32s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <defs>
              <filter
                id="bento-hub-shadow"
                x="-30%"
                y="-30%"
                width="160%"
                height="160%"
              >
                <feDropShadow
                  dx="0"
                  dy="4"
                  stdDeviation="8"
                  floodColor="#000000"
                  floodOpacity="0.09"
                />
              </filter>

              <filter
                id="bento-liquid-goo"
                x="-20%"
                y="-20%"
                width="140%"
                height="140%"
                colorInterpolationFilters="sRGB"
              >
                <feGaussianBlur
                  in="SourceGraphic"
                  stdDeviation="3.4"
                  result="blur"
                />
                <feColorMatrix
                  in="blur"
                  mode="matrix"
                  values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 28 -13"
                  result="goo"
                />
                <feDropShadow
                  in="goo"
                  dx="0"
                  dy="2"
                  stdDeviation="4"
                  floodColor="#000000"
                  floodOpacity="0.06"
                  result="shadowedGoo"
                />
                <feMerge>
                  <feMergeNode in="shadowedGoo" />
                  <feMergeNode in="goo" />
                </feMerge>
              </filter>
            </defs>

            {liquidGroups.map((group) => (
              <g
                key={group.id}
                filter="url(#bento-liquid-goo)"
                className="pointer-events-none"
              >
                {group.shells.map((d, idx) => (
                  <path key={idx} d={d} fill="#FAFAFB" />
                ))}
              </g>
            ))}

            <g>
              <CurvedActionPill
                id="remove-color"
                cx={cx}
                cy={cy}
                rInner={ring1Inner}
                rOuter={ring1Outer}
                startAngle={minusStart}
                endAngle={minusEnd}
                label="−"
                labelSize={16}
                disabled={count <= 1}
                onClick={() => changeCount(count - 1)}
                onHoverChange={(h) => setHoveredArc(h ? "minus" : null)}
                dimmed={tuneRingOpen || presetsHovered}
              />

              <CurvedActionPill
                id="count-presets"
                cx={cx}
                cy={cy}
                rInner={ring1Inner}
                rOuter={ring1Outer}
                startAngle={countStart}
                endAngle={countEnd}
                label={`${count}`}
                labelSize={16}
                active={presetsHovered}
                swatchColors={tones.slice(0, count).map(hsvaToHex)}
                onHoverChange={(h) => {
                  setHoveredArc(h ? "count" : null)
                  if (h) openPresetsOnHover()
                  else closePresetsWithDelay()
                }}
                dimmed={tuneRingOpen}
              />

              <CurvedActionPill
                id="add-color"
                cx={cx}
                cy={cy}
                rInner={ring1Inner}
                rOuter={ring1Outer}
                startAngle={plusStart}
                endAngle={plusEnd}
                label="+"
                labelSize={16}
                disabled={count >= 3}
                onClick={() => changeCount(count + 1)}
                onHoverChange={(h) => setHoveredArc(h ? "plus" : null)}
                dimmed={tuneRingOpen || presetsHovered}
              />

              <CurvedSegmentedControl
                idPrefix="harmony-primary"
                cx={cx}
                cy={cy}
                rInner={ring1Inner + 2}
                rOuter={ring1Outer - 2}
                startAngle={harmonyStart}
                endAngle={harmonyEnd}
                options={availableHarmonies}
                selected={harmony}
                onSelect={(rule) => changeHarmony(rule as ColorHarmony)}
                onHoverChange={(h) => setHoveredArc(h ? "harmony" : null)}
                onOptionHover={handleHarmonyOptionHover}
                dimmed={tuneRingOpen || presetsHovered}
              />

              <CurvedSlider
                id="brightness"
                cx={cx}
                cy={cy}
                rInner={ring1Inner}
                rOuter={ring1Outer}
                startAngle={brightnessStart}
                endAngle={brightnessEnd}
                label="Brightness"
                value={picked.v}
                min={0}
                max={100}
                step={1}
                unit="%"
                accentHex={currentHex}
                onChange={(v) => preview({ ...picked, v })}
                onCommit={() => apply()}
                onHoverChange={(h) => setHoveredArc(h ? "brightness" : null)}
                dimmed={tuneRingOpen || presetsHovered}
              />

              <CurvedActionPill
                id="tune-trigger"
                cx={cx}
                cy={cy}
                rInner={ring1Inner}
                rOuter={ring1Outer}
                startAngle={tuneStart}
                endAngle={tuneEnd}
                label="Tune"
                active={tuneRingOpen}
                hasChevron={true}
                chevronOpen={tuneRingOpen}
                onClick={() => {
                  setTuneRingOpen((prev) => !prev)
                  setPresetsHovered(false)
                }}
                onHoverChange={(h) => setHoveredArc(h ? "tune" : null)}
                dimmed={presetsHovered}
              />
            </g>

            {tuneProgress > 0.02 && (
              <g
                style={{
                  opacity: Math.min(1, tuneProgress * 1.35),
                  pointerEvents: tuneRingOpen ? "auto" : "none",
                }}
              >
                <CurvedSlider
                  id="hue-fine"
                  cx={cx}
                  cy={cy}
                  rInner={ring1Outer + 5 * tuneProgress}
                  rOuter={ring1Outer + (5 + ringThickness) * tuneProgress}
                  startAngle={hueStart}
                  endAngle={hueEnd}
                  label="Hue"
                  value={picked.h}
                  min={0}
                  max={360}
                  step={1}
                  unit="°"
                  accentHex={currentHex}
                  onChange={(h) => preview({ ...picked, h })}
                  onCommit={() => apply()}
                />

                <CurvedSlider
                  id="saturation-fine"
                  cx={cx}
                  cy={cy}
                  rInner={ring1Outer + 5 * tuneProgress}
                  rOuter={ring1Outer + (5 + ringThickness) * tuneProgress}
                  startAngle={satStart}
                  endAngle={satEnd}
                  label="Saturation"
                  value={picked.s}
                  min={0}
                  max={100}
                  step={1}
                  unit="%"
                  accentHex={currentHex}
                  onChange={(s) => preview({ ...picked, s })}
                  onCommit={() => apply()}
                />
              </g>
            )}

            {presetsProgress > 0.02 && (
              <g
                onPointerEnter={openPresetsOnHover}
                onPointerLeave={closePresetsWithDelay}
                style={{
                  opacity: Math.min(1, presetsProgress * 1.35),
                  pointerEvents: presetsHovered ? "auto" : "none",
                }}
              >
                {PRESETS.map((preset, idx) => {
                  const targetStart = -52.5 + idx * 15
                  const startA = targetStart * presetsProgress
                  const endA = startA + 13.5 * presetsProgress
                  return (
                    <CurvedActionPill
                      key={preset.name}
                      id={`preset-${preset.name}`}
                      cx={cx}
                      cy={cy}
                      rInner={ring1Outer + 5 * presetsProgress}
                      rOuter={
                        ring1Outer + (5 + ringThickness) * presetsProgress
                      }
                      startAngle={startA}
                      endAngle={endA}
                      swatchColors={[preset.colors[0]]}
                      swatchOnly={true}
                      onClick={() => {
                        const next = harmonize(
                          hexToHsva(preset.colors[0]),
                          current.current.harmony,
                          current.current.count
                        )
                        setTones(next)
                        current.current.tones = next
                        apply(next)
                      }}
                    />
                  )
                })}
              </g>
            )}

            <g
              onPointerEnter={() => setWheelActive(true)}
              onPointerLeave={() => {
                if (drag.current === null) setWheelActive(false)
              }}
              style={{
                opacity: tuneRingOpen || presetsHovered ? 0.6 : 1,
                transition: "opacity 0.25s ease",
              }}
            >
              <circle
                cx={cx}
                cy={cy}
                r={hubRadius}
                fill="#FFFFFF"
                stroke="#E4E4E7"
                strokeWidth="2"
                filter="url(#bento-hub-shadow)"
              />

              <foreignObject
                x={cx - wheelDiscSize / 2}
                y={cy - wheelDiscSize / 2}
                width={wheelDiscSize}
                height={wheelDiscSize}
                style={{
                  overflow: "visible",
                }}
              >
                <div
                  ref={wheelRef}
                  className="relative flex items-center justify-center rounded-full"
                  style={{
                    width: wheelDiscSize,
                    height: wheelDiscSize,
                  }}
                  onClick={(e) => e.stopPropagation()}
                  onPointerDown={() => setWheelActive(true)}
                >
                  <Wheel
                    width={wheelDiscSize}
                    height={wheelDiscSize}
                    color={{ ...picked, v: 100 }}
                    pointer={() => null}
                    onChange={(value) => {
                      drag.current = "wheel"
                      setWheelActive(true)
                      preview({
                        ...value.hsva,
                        v: current.current.tones[current.current.selected].v,
                      })
                    }}
                  />

                  {tones.slice(0, count).map((tone, index) => {
                    const a = ((180 - tone.h) * Math.PI) / 180
                    const r = ((tone.s / 100) * wheelDiscSize) / 2
                    return (
                      <button
                        key={index}
                        type="button"
                        aria-label={`${TONE_NAMES[index]} color point`}
                        data-hue={tone.h}
                        data-saturation={tone.s}
                        tabIndex={index === 0 ? 0 : -1}
                        aria-disabled={index !== 0}
                        aria-pressed={selected === index}
                        title={
                          index === 0
                            ? "Main color · drag or use arrow keys"
                            : `Linked ${TONE_NAMES[index].toLowerCase()} · ${harmony}`
                        }
                        className="absolute -translate-x-1/2 -translate-y-1/2 touch-none rounded-full border-[2.5px] border-white"
                        style={{
                          width:
                            index === 0
                              ? wheelActive
                                ? 32
                                : 26
                              : wheelActive
                                ? 22
                                : 18,
                          height:
                            index === 0
                              ? wheelActive
                                ? 32
                                : 26
                              : wheelActive
                                ? 22
                                : 18,
                          left: wheelDiscSize / 2 + r * Math.cos(a),
                          top: wheelDiscSize / 2 + r * Math.sin(a),
                          background: hsvaToHex(tone),
                          boxShadow:
                            selected === index
                              ? "0 0 0 2px #2229, 0 4px 10px #0006"
                              : "0 0 0 1px #2229",
                          zIndex: selected === index ? 3 : 2,
                          pointerEvents: index === 0 ? "auto" : "none",
                          transition:
                            drag.current !== null || animating
                              ? "width 0.15s ease, height 0.15s ease"
                              : "all 0.25s cubic-bezier(0.22, 1, 0.36, 1)",
                        }}
                        onKeyDown={(e) => keyPoint(e, index)}
                        onPointerDown={(e) => {
                          e.stopPropagation()
                          setWheelActive(true)
                          setSelected(index)
                          current.current.selected = index
                          drag.current = index
                          e.currentTarget.setPointerCapture(e.pointerId)
                        }}
                        onPointerMove={(e) => {
                          if (drag.current === index) movePoint(e, index)
                        }}
                      />
                    )
                  })}
                </div>
              </foreignObject>
            </g>
          </svg>
        </div>

        <div className="pointer-events-none absolute right-3 bottom-2.5 left-3 z-20 flex items-center justify-between">
          <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border bg-white/85 px-2.5 py-1 text-zinc-800 shadow-sm backdrop-blur-sm">
            {tones.slice(0, count).map((t, i) => {
              const hex = hsvaToHex(t)
              return (
                <button
                  key={i}
                  type="button"
                  title={`Select ${TONE_NAMES[i]} (${hex.toUpperCase()})`}
                  onClick={() => {
                    setSelected(i)
                    current.current.selected = i
                  }}
                  className={`size-4 rounded-full border transition-all duration-300 ${
                    selected === i
                      ? "scale-125 ring-2 ring-zinc-700/40"
                      : "opacity-80 hover:scale-110"
                  }`}
                  style={{ backgroundColor: hex }}
                />
              )
            })}
            <span className="ml-1 font-mono text-[10px] opacity-75">
              {TONE_NAMES[selected]}
            </span>
          </div>
        </div>

        {harmonyTip && (
          <div
            role="tooltip"
            className="pointer-events-none fixed z-[400] rounded-md bg-zinc-900 px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap text-white shadow-lg"
            style={{
              left: harmonyTip.x,
              top: harmonyTip.y,
              transform: "translate(-50%, calc(-100% - 10px))",
            }}
          >
            {harmonyTip.text}
          </div>
        )}
      </HomeBox>
    </div>
  )
}
