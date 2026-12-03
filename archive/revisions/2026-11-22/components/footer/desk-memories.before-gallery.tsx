"use client"

import { useRef, useState } from "react"
import {
  DeskMediaViewer,
  type DeskMedia,
  type MediaOrigin,
} from "./desk-media-viewer"
import Image from "next/image"
import { DigicamFront } from "./digicam-front"
import styles from "./desk-scene.module.css"

/** Desk props stay in the same world plane as the mat and laptop. */
export function DeskMemories() {
  const [media, setMedia] = useState<DeskMedia | null>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  const origin = useRef<MediaOrigin>({ left: 0, top: 0, width: 1, height: 1 })
  return (
    <>
      <div className={styles.memories}>
        <button
          type="button"
          className={styles.digicam}
          data-open={media?.kind === "camera"}
          aria-label="Open digicam webcam"
          aria-haspopup="dialog"
          onClick={(event) => {
            opener.current = event.currentTarget
            const rect = event.currentTarget.getBoundingClientRect()
            const width = event.currentTarget.offsetWidth
            const height = event.currentTarget.offsetHeight
            origin.current = {
              left: rect.left + (rect.width - width) / 2,
              top: rect.top + (rect.height - height) / 2,
              width,
              height,
            }
            setMedia({ kind: "camera" })
          }}
        >
          <DigicamFront />
        </button>
        {[
          ["/gep1.jpeg", "Good company", styles.printOne],
          ["/gep2.jpeg", "Little moments", styles.printTwo],
          ["/profile.jpg", "From the archives", styles.printThree],
        ].map(([src, caption, placement]) => (
          <button
            type="button"
            className={`${styles.polaroid} ${placement}`}
            key={src}
            aria-label={`View photo: ${caption}`}
            aria-haspopup="dialog"
            onClick={(event) => {
              opener.current = event.currentTarget
              origin.current = event.currentTarget.getBoundingClientRect()
              setMedia({ kind: "photo", src, caption })
            }}
          >
            <div>
              <Image
                src={src}
                alt=""
                fill
                sizes="(max-width: 639px) 100px, 160px"
              />
            </div>
            <span className={styles.printCaption}>{caption}</span>
          </button>
        ))}
      </div>
      {media && (
        <DeskMediaViewer
          media={media}
          origin={origin.current}
          onClose={() => {
            setMedia(null)
            requestAnimationFrame(() =>
              opener.current?.focus({ preventScroll: true })
            )
          }}
        />
      )}
    </>
  )
}
