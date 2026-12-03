"use client"

import { useRef, useState } from "react"
import {
  DeskMediaViewer,
  type DeskMedia,
  type MediaOrigin,
} from "./desk-media-viewer"
import Image from "next/image"
import { DigicamFront } from "./digicam-front"
import { DraggableSticker } from "./draggable-sticker"
import { DeskPhotoGallery, DESK_PHOTOS } from "./desk-photo-gallery"
import styles from "./desk-scene.module.css"

/** Desk props stay in the same world plane as the mat and laptop. */
export function DeskMemories({ playing = false }: { playing?: boolean }) {
  const [media, setMedia] = useState<DeskMedia | null>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  const stack = useRef<HTMLButtonElement>(null)
  const [galleryOpen, setGalleryOpen] = useState(false)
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
        {DESK_PHOTOS.map(({ src, caption }, index) => (
          <DraggableSticker
            key={src}
            className={`${styles.polaroid} ${[styles.printOne, styles.printTwo, styles.printThree][index]}`}
            initialRotation={[11, 15, -9][index]}
            canDrag={!playing}
            rotatable={false}
            label={`View photo: ${caption}. Drag to move.`}
            onActivate={(button) => {
              opener.current = button
              origin.current = button.getBoundingClientRect()
              setMedia({ kind: "photo", src, caption })
            }}
          >
            <div>
              <Image
                src={src}
                alt=""
                fill
                sizes="(max-width: 639px) 100px, 160px"
                draggable={false}
              />
            </div>
            <span className={styles.printCaption}>{caption}</span>
          </DraggableSticker>
        ))}
        <button
          ref={stack}
          type="button"
          className={styles.photoStack}
          aria-label="Open Polaroid photo collection"
          aria-haspopup="dialog"
          onClick={() => setGalleryOpen(true)}
        >
          <span className={styles.stackSheet} />
          <span className={styles.stackSheet} />
          <span className={styles.stackCover}>
            <span>
              <Image src="/gep1.jpeg" alt="" fill sizes="160px" />
            </span>
            <strong>Little moments</strong>
            <small>{DESK_PHOTOS.length} PRINTS / OPEN ↗</small>
          </span>
        </button>
      </div>
      {galleryOpen && (
        <DeskPhotoGallery
          onClose={() => {
            setGalleryOpen(false)
            requestAnimationFrame(() =>
              stack.current?.focus({ preventScroll: true })
            )
          }}
          onSelect={(photo) => {
            const button = stack.current!
            opener.current = button
            origin.current = button.getBoundingClientRect()
            setGalleryOpen(false)
            setMedia({ kind: "photo", ...photo })
          }}
        />
      )}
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
