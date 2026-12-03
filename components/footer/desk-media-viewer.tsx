"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import styles from "./desk-media-viewer.module.css"
import { DigicamFront } from "./digicam-front"
import { CameraHistogram } from "./camera-histogram"
import { usePageVisibility } from "@/hooks/use-browser-preferences"

export type MediaOrigin = {
  left: number
  top: number
  width: number
  height: number
}

export type DeskMedia =
  { kind: "photo"; src: string; caption: string } | { kind: "camera" }
const looks = [
  { name: "COLOR", filter: "none" },
  { name: "FILM", filter: "sepia(.25) saturate(.8) contrast(.95)" },
  { name: "B&W", filter: "grayscale(1) contrast(1.1)" },
  { name: "WARM", filter: "sepia(.3) saturate(1.2) hue-rotate(-8deg)" },
  { name: "COOL", filter: "saturate(.85) hue-rotate(12deg) contrast(1.05)" },
  { name: "CHROME", filter: "saturate(1.35) contrast(1.15)" },
] as const

export function DeskMediaViewer({
  media,
  onClose,
  origin,
}: {
  media: DeskMedia
  onClose: () => void
  origin: MediaOrigin
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const transition = useRef<Animation | null>(null)
  const flip = useRef<HTMLDivElement>(null)
  const flipTransition = useRef<Animation | null>(null)
  const closing = useRef(false)
  const pageVisible = usePageVisibility()
  const video = useRef<HTMLVideoElement>(null)
  const stream = useRef<MediaStream | null>(null)
  const capturePending = useRef(false)
  const live = useRef(true)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState("")
  const [snapshot, setSnapshot] = useState<string | null>(null)
  const [look, setLook] = useState(0)
  const [grid, setGrid] = useState(true)
  const [flash, setFlash] = useState(false)
  const [flashEnabled, setFlashEnabled] = useState(true)
  const [histogram, setHistogram] = useState(true)
  const [exposure, setExposure] = useState(0)
  const imageFilter = `${looks[look].filter === "none" ? "" : looks[look].filter} brightness(${Math.pow(2, exposure)})`
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const captureTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    live.current = true
    const node = dialog.current
    node?.showModal()
    const panel = body.current
    if (panel && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const rect = panel.getBoundingClientRect()
      const scale = Math.min(
        origin.width / rect.width,
        origin.height / rect.height
      )
      const x = origin.left + origin.width / 2 - rect.left - rect.width / 2
      const y = origin.top + origin.height / 2 - rect.top - rect.height / 2
      transition.current = panel.animate(
        [
          {
            transform: `translate(${x}px, ${y}px) scale(${scale}) rotate(${media.kind === "camera" ? -13 : 0}deg)`,
            opacity: 1,
          },
          { transform: "translate(0, 0) scale(1) rotate(0deg)", opacity: 1 },
        ],
        { duration: 680, easing: "cubic-bezier(.22, 1, .36, 1)" }
      )
    }
    if (
      media.kind === "camera" &&
      flip.current &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      flipTransition.current = flip.current.animate(
        [{ transform: "rotateY(180deg)" }, { transform: "rotateY(360deg)" }],
        { duration: 680, easing: "cubic-bezier(.22, 1, .36, 1)" }
      )
    }
    const overflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      live.current = false
      transition.current?.cancel()
      flipTransition.current?.cancel()
      node?.close()
      document.body.style.overflow = overflow
      stream.current?.getTracks().forEach((track) => track.stop())
      if (flashTimer.current) clearTimeout(flashTimer.current)
      if (captureTimer.current) clearTimeout(captureTimer.current)
    }
  }, [media.kind, origin])

  useEffect(() => {
    if (media.kind !== "camera" || snapshot) return
    let cancelled = false
    let acquired: MediaStream | null = null
    setReady(false)
    setError("")
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Camera access needs HTTPS or localhost in a supported browser.")
      return
    }
    navigator.mediaDevices
      .getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      })
      .then(async (camera) => {
        if (cancelled) {
          camera.getTracks().forEach((track) => track.stop())
          return
        }
        acquired = camera
        stream.current = camera
        if (video.current) {
          video.current.srcObject = camera
          await video.current.play()
        }
      })
      .catch((reason: unknown) => {
        if (cancelled) return
        acquired?.getTracks().forEach((track) => track.stop())
        const name = reason instanceof DOMException ? reason.name : ""
        setError(
          name === "NotAllowedError"
            ? "Camera permission was blocked. Allow it in your browser, then reopen the camera."
            : name === "NotFoundError"
              ? "No webcam was found on this device."
              : "The webcam could not start. Close other camera apps and try again."
        )
      })
    return () => {
      cancelled = true
      acquired?.getTracks().forEach((track) => track.stop())
      if (stream.current === acquired) stream.current = null
    }
  }, [media.kind, snapshot])

  useEffect(
    () => () => {
      if (snapshot) URL.revokeObjectURL(snapshot)
    },
    [snapshot]
  )

  const close = () => {
    if (closing.current) return
    closing.current = true
    setFlash(false)
    if (flashTimer.current) clearTimeout(flashTimer.current)
    if (captureTimer.current) clearTimeout(captureTimer.current)
    if (dialog.current) dialog.current.dataset.closing = "true"
    stream.current?.getTracks().forEach((track) => track.stop())
    const panel = body.current
    if (!panel || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClose()
      return
    }
    const current = getComputedStyle(panel)
    const currentTransform = current.transform
    const currentOpacity = current.opacity
    transition.current?.cancel()
    const rect = panel.getBoundingClientRect()
    const scale = Math.min(
      origin.width / rect.width,
      origin.height / rect.height
    )
    const x = origin.left + origin.width / 2 - rect.left - rect.width / 2
    const y = origin.top + origin.height / 2 - rect.top - rect.height / 2
    transition.current = panel.animate(
      [
        { transform: currentTransform, opacity: currentOpacity },
        {
          transform: `translate(${x}px, ${y}px) scale(${scale}) rotate(${media.kind === "camera" ? -13 : 0}deg)`,
          opacity: media.kind === "camera" ? 1 : 0,
        },
      ],
      { duration: 380, easing: "cubic-bezier(.4, 0, .8, .3)", fill: "forwards" }
    )
    if (media.kind === "camera" && flip.current) {
      const rotation = getComputedStyle(flip.current).transform
      flipTransition.current?.cancel()
      flipTransition.current = flip.current.animate(
        [{ transform: rotation }, { transform: "rotateY(180deg)" }],
        {
          duration: 380,
          easing: "cubic-bezier(.4, 0, .8, .3)",
          fill: "forwards",
        }
      )
    }
    transition.current.finished.then(onClose, () => {})
  }

  const capture = () => {
    const source = video.current
    if (
      !source ||
      !ready ||
      capturePending.current ||
      flash ||
      !source.videoWidth
    )
      return
    capturePending.current = true
    const shoot = () => {
      if (!live.current || closing.current || !source.videoWidth) {
        capturePending.current = false
        return
      }
      const canvas = document.createElement("canvas")
      // Match the mirrored 4:3 viewfinder, including its center crop and selected look.
      const sourceRatio = source.videoWidth / source.videoHeight
      const cropWidth =
        sourceRatio > 4 / 3 ? (source.videoHeight * 4) / 3 : source.videoWidth
      const cropHeight = (cropWidth * 3) / 4
      canvas.width = Math.round(cropWidth)
      canvas.height = Math.round(cropHeight)
      const ctx = canvas.getContext("2d")
      if (!ctx) {
        capturePending.current = false
        setError("Could not capture this frame. Please try again.")
        return
      }
      ctx.translate(canvas.width, 0)
      ctx.scale(-1, 1)
      ctx.filter = imageFilter
      ctx.drawImage(
        source,
        (source.videoWidth - cropWidth) / 2,
        (source.videoHeight - cropHeight) / 2,
        cropWidth,
        cropHeight,
        0,
        0,
        canvas.width,
        canvas.height
      )
      canvas.toBlob(
        (blob) => {
          capturePending.current = false
          if (!live.current || closing.current) return
          if (blob) setSnapshot(URL.createObjectURL(blob))
          else setError("Could not save that frame. Please try again.")
        },
        "image/jpeg",
        0.94
      )
    }
    if (flashEnabled) {
      // Hold the viewport white before sampling so its light reaches the webcam.
      setFlash(true)
      captureTimer.current = setTimeout(shoot, 350)
      flashTimer.current = setTimeout(() => {
        if (live.current) setFlash(false)
      }, 1000)
    } else shoot()
  }

  return createPortal(
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-label={
        media.kind === "camera" ? "Pocket digicam webcam" : media.caption
      }
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div
        ref={body}
        className={
          media.kind === "camera" ? styles.cameraShell : styles.photoBody
        }
      >
        <div
          ref={flip}
          className={media.kind === "camera" ? styles.cameraFlip : undefined}
        >
          {media.kind === "camera" && (
            <div className={styles.cameraFront}>
              <DigicamFront />
            </div>
          )}
          <div
            className={media.kind === "camera" ? styles.cameraBody : undefined}
          >
            {media.kind === "camera" && (
              <div className={styles.topPlate}>
                <button
                  type="button"
                  className={styles.modeDial}
                  onClick={() => setLook((look + 1) % looks.length)}
                  disabled={!!snapshot}
                  aria-label={`Change color grade. Current: ${looks[look].name}`}
                >
                  P<span>MODE</span>
                </button>
                <button
                  type="button"
                  className={styles.exposureDial}
                  onClick={() =>
                    setExposure(exposure >= 1 ? -1 : exposure + 0.5)
                  }
                  disabled={!!snapshot}
                  aria-label={`Exposure ${exposure} EV. Click to adjust.`}
                >
                  {exposure > 0 ? "+" : ""}
                  {exposure}
                  <span>EV</span>
                </button>
                <button
                  type="button"
                  className={styles.powerButton}
                  onClick={close}
                  aria-label="Power off camera"
                >
                  ⏻
                </button>
                <button
                  type="button"
                  className={styles.topShutter}
                  disabled={!ready || !!snapshot || !!error}
                  onClick={capture}
                  aria-label="Top shutter: capture photo"
                >
                  <span />
                </button>
              </div>
            )}
            <div className={styles.topBar}>
              <span>
                {media.kind === "camera"
                  ? "POCKET / DIGITAL 07"
                  : "FROM THE ARCHIVES"}
              </span>
              <button
                type="button"
                onClick={close}
                aria-label={
                  media.kind === "camera"
                    ? "Close camera"
                    : "Close photo viewer"
                }
              >
                Close ×
              </button>
            </div>
            {media.kind === "photo" ? (
              <figure className={styles.largePrint}>
                <img src={media.src} alt={media.caption} />
                <figcaption>{media.caption}</figcaption>
              </figure>
            ) : (
              <>
                <div className={styles.cameraPanel}>
                  <div
                    className={styles.lcd}
                    data-flash={flash}
                    data-live={ready && !snapshot && pageVisible}
                  >
                    {snapshot ? (
                      <img src={snapshot} alt="Your captured webcam photo" />
                    ) : (
                      <video
                        ref={video}
                        autoPlay
                        muted
                        playsInline
                        style={{ filter: imageFilter }}
                        onLoadedData={() => setReady(true)}
                      />
                    )}
                    <div className={styles.displayTexture} aria-hidden />
                    {!snapshot && (
                      <div className={styles.viewfinder} aria-hidden>
                        <div className={styles.readout}>
                          <b>AUTO</b>
                          <span>{ready ? "● LIVE" : "STANDBY"}</span>
                          <span>▰▰▰▱</span>
                        </div>
                        {grid && <div className={styles.grid} />}
                        <div className={styles.focusBox} />
                        <div className={styles.settings}>
                          <span>
                            1/125　F2.8　{exposure > 0 ? "+" : ""}
                            {exposure} EV {flashEnabled ? "⚡" : ""}
                          </span>
                          <span>{looks[look].name}　4:3</span>
                        </div>
                      </div>
                    )}
                    {!ready && !snapshot && !error && (
                      <p className={styles.notice}>
                        Allow webcam access to look through the viewfinder.
                      </p>
                    )}
                    {error && (
                      <p className={styles.notice} role="alert">
                        {error}
                      </p>
                    )}
                    {histogram && (
                      <CameraHistogram
                        video={video}
                        snapshot={snapshot}
                        filter={imageFilter}
                        active={pageVisible && (ready || !!snapshot)}
                      />
                    )}
                    {snapshot && (
                      <span className={styles.saved}>✓ CAPTURED</span>
                    )}
                  </div>
                  <div className={styles.hardwareControls}>
                    <span className={styles.model}>
                      07<span>MEGA PIXELS</span>
                    </span>
                    <button
                      type="button"
                      className={styles.shutter}
                      disabled={!ready || !!snapshot || !!error}
                      onClick={capture}
                      aria-label="Capture photo"
                    >
                      <span />
                    </button>
                    <span className={styles.shutterLabel}>OK / SHOOT</span>
                    {!snapshot && (
                      <>
                        <button
                          type="button"
                          onClick={() => setGrid(!grid)}
                          aria-pressed={grid}
                        >
                          GRID
                        </button>
                        <button
                          type="button"
                          onClick={() => setFlashEnabled(!flashEnabled)}
                          aria-pressed={flashEnabled}
                          aria-label="Toggle screen flash"
                        >
                          ⚡ {flashEnabled ? "ON" : "OFF"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setLook((look + 1) % looks.length)}
                          aria-label="Change photo look"
                        >
                          {looks[look].name}
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => setHistogram(!histogram)}
                      aria-pressed={histogram}
                      aria-label="Toggle RGB histogram"
                    >
                      HIST
                    </button>
                  </div>
                </div>
                <div className={styles.bottomBar}>
                  {snapshot ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setSnapshot(null)
                          setFlash(false)
                        }}
                      >
                        ← Take another
                      </button>
                      <a href={snapshot} download="pocket-digicam.jpg">
                        Save photo ↓
                      </a>
                    </>
                  ) : (
                    <span>Live preview · photos stay on your device</span>
                  )}
                  <span role="status" className="sr-only">
                    {snapshot
                      ? "Photo captured. Save it or take another."
                      : ready
                        ? "Webcam ready. Press the shutter to capture a photo."
                        : "Waiting for webcam access."}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      {media.kind === "camera" && (
        <div className={styles.screenFlash} data-flash={flash} aria-hidden />
      )}
    </dialog>,
    document.body
  )
}
