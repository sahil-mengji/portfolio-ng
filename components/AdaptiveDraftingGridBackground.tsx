"use client"

import React, { useEffect, useState, useMemo, useRef, memo } from "react"
import DraftingGridBackground from "./DraftingGridBackground"
import { defaultPalette } from "@/lib/color-utils"

interface AdaptiveDraftingGridBackgroundProps {
  contained?: boolean
  majorEvery?: number
  cellSize?: number
  bgColor?: string
  inkColor?: string
  showArcs?: boolean
  showAngles?: boolean
  margin?: number
  extraUnits?: number // additional units beyond viewport coverage
}

/**
 * Renders the drafting grid as a full‑screen or container-sized background.
 * Container mode measures its own surface and keeps grid cells at their set size.
 * The grid's origin (bottom‑left corner of the plot area)
 * is pinned to the bottom‑left of the viewport. Extra grid
 * units cause the pattern to overflow to the top and right,
 * which is clipped by the container.
 *
 * Colors resolve via CSS vars (var(--grid-bg)/var(--grid-ink)) with default-
 * palette fallbacks: no context subscription, so the grid never re-renders
 * on theme drags — the browser repaints it instantly from preview DOM writes.
 */
const AdaptiveDraftingGridBackground = memo(
  function AdaptiveDraftingGridBackground({
    contained = false,
    majorEvery = 5,
    cellSize = 20,
    bgColor,
    inkColor,
    showArcs = true,
    showAngles = true,
    margin = 60,
    extraUnits = 2,
  }: AdaptiveDraftingGridBackgroundProps) {
    // Primary is site bg, guidelines: white on dark hues, darker shade on light
    // palette.gridBg / gridInk implement the luminance rule
    const backgroundColor =
      bgColor ?? `var(--grid-bg, ${defaultPalette.gridBg})`
    const drawingColor =
      inkColor ?? `var(--grid-ink, ${defaultPalette.gridInk})`

    const container = useRef<HTMLDivElement>(null)
    const [mounted, setMounted] = useState(false)
    const [viewport, setViewport] = useState({
      width: 800,
      height: 600,
    })

    useEffect(() => {
      setMounted(true)
      if (contained && container.current) {
        const node = container.current
        const measure = () => {
          const width = Math.ceil(node.clientWidth / cellSize) * cellSize
          const height = Math.ceil(node.clientHeight / cellSize) * cellSize
          setViewport((previous) =>
            previous.width === width && previous.height === height
              ? previous
              : { width, height }
          )
        }
        measure()
        const observer = new ResizeObserver(measure)
        observer.observe(node)
        return () => observer.disconnect()
      }
      const handleResize = () => {
        setViewport({ width: window.innerWidth, height: window.innerHeight })
      }
      handleResize()
      window.addEventListener("resize", handleResize)
      return () => window.removeEventListener("resize", handleResize)
    }, [contained, cellSize])

    // Compute the number of units needed to cover the viewport
    // plus a little extra so the grid can overflow to top/right.
    const xUnits = useMemo(
      () => Math.ceil(viewport.width / cellSize) + extraUnits,
      [viewport.width, cellSize, extraUnits]
    )
    const yUnits = useMemo(
      () => Math.ceil(viewport.height / cellSize) + extraUnits,
      [viewport.height, cellSize, extraUnits]
    )

    // SVG pixel dimensions (including margins)
    const svgWidth = xUnits * cellSize + 2 * margin
    const svgHeight = yUnits * cellSize + 2 * margin

    // Avoid hydration mismatch from floating-point SVG geometry:
    // render a solid placeholder on server, full grid only after mount
    if (!mounted) {
      return (
        <div
          ref={container}
          style={{
            position: contained ? "absolute" : "fixed",
            inset: 0,
            overflow: "hidden",
            pointerEvents: "none",
            zIndex: 0,
            backgroundColor,
          }}
        />
      )
    }

    return (
      <div
        ref={container}
        suppressHydrationWarning
        style={{
          position: contained ? "absolute" : "fixed",
          inset: 0,
          overflow: "hidden",
          pointerEvents: "none", // allow clicks to pass through if needed
          zIndex: 0,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: -margin,
            bottom: -margin,
            width: svgWidth,
            height: svgHeight,
          }}
        >
          <DraftingGridBackground
            xUnits={xUnits}
            yUnits={yUnits}
            majorEvery={majorEvery}
            cellSize={cellSize}
            bgColor={backgroundColor}
            inkColor={drawingColor}
            showArcs={showArcs}
            showAngles={showAngles}
            margin={margin}
            svgWidth={svgWidth}
            svgHeight={svgHeight}
          />
        </div>
      </div>
    )
  }
)

export default AdaptiveDraftingGridBackground
