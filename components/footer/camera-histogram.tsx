"use client"

import { useEffect, useRef, type RefObject } from "react"
import styles from "./desk-media-viewer.module.css"

export function CameraHistogram({
  video,
  snapshot,
  filter,
  active,
}: {
  video: RefObject<HTMLVideoElement | null>
  snapshot: string | null
  filter: string
  active: boolean
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (!active) return
    const sample = document.createElement("canvas")
    sample.width = 96
    sample.height = 72
    const ctx = sample.getContext("2d", { willReadFrequently: true })
    const output = canvas.current?.getContext("2d")
    if (!ctx || !output) return
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | undefined
    const image = snapshot ? new Image() : null
    const draw = () => {
      if (cancelled) return
      const source = image || video.current
      if (
        !source ||
        (image
          ? !image.complete || !image.naturalWidth
          : !video.current?.videoWidth)
      )
        return
      const w = image?.naturalWidth || video.current!.videoWidth
      const h = image?.naturalHeight || video.current!.videoHeight
      const cropW = Math.min(w, (h * 4) / 3),
        cropH = (cropW * 3) / 4
      ctx.filter = image ? "none" : filter
      ctx.drawImage(
        source,
        (w - cropW) / 2,
        (h - cropH) / 2,
        cropW,
        cropH,
        0,
        0,
        96,
        72
      )
      const pixels = ctx.getImageData(0, 0, 96, 72).data
      const bins = [
        new Uint32Array(64),
        new Uint32Array(64),
        new Uint32Array(64),
      ]
      let max = 1
      for (let i = 0; i < pixels.length; i += 4)
        for (let channel = 0; channel < 3; channel++) {
          const count = ++bins[channel][pixels[i + channel] >> 2]
          max = Math.max(max, count)
        }
      output.clearRect(0, 0, 192, 64)
      output.fillStyle = "#091218b8"
      output.fillRect(0, 0, 192, 64)
      output.strokeStyle = "#ffffff25"
      output.lineWidth = 1
      output.beginPath()
      output.moveTo(0, 63)
      output.lineTo(192, 63)
      output.stroke()
      const colors = ["#ff9f9c", "#acdfa6", "#95bcf3"]
      bins.forEach((values, channel) => {
        output.beginPath()
        output.moveTo(0, 64)
        values.forEach((count, index) =>
          output.lineTo(index * 3, 62 - Math.sqrt(count / max) * 56)
        )
        output.lineTo(192, 64)
        output.closePath()
        output.globalAlpha = 0.28
        output.fillStyle = colors[channel]
        output.fill()
        output.globalAlpha = 0.85
        output.strokeStyle = colors[channel]
        output.stroke()
      })
      output.globalAlpha = 1
    }
    if (image) {
      image.onload = draw
      image.src = snapshot!
    } else {
      const tick = () => {
        draw()
        if (!cancelled) timer = setTimeout(tick, 250)
      }
      tick()
    }
    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
      if (image) image.onload = null
    }
  }, [video, snapshot, filter, active])
  return (
    <canvas
      ref={canvas}
      width="192"
      height="64"
      className={styles.histogram}
      role="img"
      aria-label="RGB brightness histogram of the camera image"
    />
  )
}
