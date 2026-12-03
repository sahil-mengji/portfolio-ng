"use client"

import { useEffect, useRef } from "react"
import { createPortal } from "react-dom"
import Image from "next/image"
import styles from "./desk-workshop.module.css"

export const DESK_PHOTOS = [
  { src: "/gep1.jpeg", caption: "Good company", note: "01 / PEOPLE" },
  { src: "/gep2.jpeg", caption: "Little moments", note: "02 / MEMORIES" },
  { src: "/profile.jpg", caption: "From the archives", note: "03 / PORTRAIT" },
] as const

export function DeskPhotoGallery({
  onClose,
  onSelect,
}: {
  onClose: () => void
  onSelect: (
    photo: { src: string; caption: string },
    button: HTMLButtonElement
  ) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    dialog.current?.showModal()
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      dialog.current?.close()
      document.body.style.overflow = previous
    }
  }, [])
  return createPortal(
    <dialog
      ref={dialog}
      className={styles.galleryDialog}
      aria-label="Polaroid photo archive"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <header>
        <div>
          <span>
            PERSONAL ARCHIVE / {String(DESK_PHOTOS.length).padStart(2, "0")}
          </span>
          <h2>Little moments.</h2>
          <p>A few things worth keeping.</p>
        </div>
        <button type="button" onClick={onClose}>
          Close ×
        </button>
      </header>
      <div className={styles.galleryGrid}>
        {DESK_PHOTOS.map((photo, index) => (
          <button
            type="button"
            key={photo.src}
            onClick={(event) => onSelect(photo, event.currentTarget)}
            aria-label={`View ${photo.caption}`}
            style={{ rotate: `${index % 2 ? 2 : -2}deg` }}
          >
            <div>
              <Image
                src={photo.src}
                alt={photo.caption}
                fill
                sizes="(max-width: 639px) 80vw, 350px"
              />
            </div>
            <strong>{photo.caption}</strong>
            <span>{photo.note}</span>
          </button>
        ))}
      </div>
    </dialog>,
    document.body
  )
}
