"use client"

import { useEffect, useRef, useState, type RefObject } from "react"
import { createPortal } from "react-dom"
import { DESK_STICKERS, type LaptopSticker } from "./desk-sticker-library"
import styles from "./desk-workshop.module.css"

type Selection = { asset: string; label: string }
export function StickerTray({
  lid,
  onPlace,
  onClose,
}: {
  lid: RefObject<HTMLDivElement | null>
  onPlace: (sticker: LaptopSticker) => void
  onClose: () => void
}) {
  const [query, setQuery] = useState("")
  const [preview, setPreview] = useState<Selection | null>(null)
  const [announcement, setAnnouncement] = useState("")
  const ghost = useRef<HTMLDivElement>(null)
  const tray = useRef<HTMLElement>(null)
  const drag = useRef<{
    item: Selection
    x: number
    y: number
    moved: boolean
  } | null>(null)
  const dragged = useRef(false)
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    document.addEventListener("keydown", key)
    tray.current
      ?.querySelector<HTMLButtonElement>("button")
      ?.focus({ preventScroll: true })
    return () => {
      document.removeEventListener("keydown", key)
      delete lid.current?.dataset.dropTarget
    }
  }, [lid, onClose])
  const add = (item: Selection, x = 0.4, y = 0.36) => {
    onPlace({
      key: `sticker-${globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`,
      asset: item.asset,
      label: item.label,
      x: Math.max(1, Math.min(79, x * 100 - 10)),
      y: Math.max(1, Math.min(72, y * 100 - 10)),
      width: 21,
      rotation: -7,
    })
    setAnnouncement(`${item.label} added to laptop. Double tap it to rotate.`)
  }
  return createPortal(
    <>
      <aside ref={tray} className={styles.tray} aria-label="Sticker collection">
        <header>
          <div>
            <span>DESK ARCHIVE / 01</span>
            <h2>Sticker collection</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sticker tray"
          >
            ×
          </button>
        </header>
        <p>
          Drag onto the lid. Tap to add. Double tap a placed sticker to rotate
          it.
        </p>
        <input
          type="search"
          aria-label="Find a sticker"
          placeholder="Find your next sticker…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className={styles.trayGrid}>
          {DESK_STICKERS.filter(([, label]) =>
            label.toLowerCase().includes(query.toLowerCase())
          ).map(([asset, label]) => (
            <button
              key={asset}
              type="button"
              aria-label={`Add ${label}`}
              draggable={false}
              onPointerDown={(event) => {
                if (event.button !== 0) return
                dragged.current = false
                drag.current = {
                  item: { asset, label },
                  x: event.clientX,
                  y: event.clientY,
                  moved: false,
                }
                event.currentTarget.setPointerCapture(event.pointerId)
              }}
              onPointerMove={(event) => {
                const start = drag.current
                if (
                  !start ||
                  Math.hypot(event.clientX - start.x, event.clientY - start.y) <
                    6
                )
                  return
                if (!start.moved) {
                  start.moved = true
                  setPreview(start.item)
                }
                if (ghost.current) {
                  ghost.current.style.left = `${event.clientX}px`
                  ghost.current.style.top = `${event.clientY}px`
                }
                const bounds = lid.current?.getBoundingClientRect()
                if (lid.current && bounds)
                  lid.current.dataset.dropTarget = String(
                    event.clientX >
                      (tray.current?.getBoundingClientRect().right ?? 0) &&
                      event.clientX >= bounds.left &&
                      event.clientX <= bounds.right &&
                      event.clientY >= bounds.top &&
                      event.clientY <= bounds.bottom
                  )
              }}
              onPointerUp={(event) => {
                const start = drag.current
                dragged.current = !!start?.moved
                const bounds = lid.current?.getBoundingClientRect()
                if (
                  start?.moved &&
                  bounds &&
                  event.clientX >
                    (tray.current?.getBoundingClientRect().right ?? 0) &&
                  event.clientX >= bounds.left &&
                  event.clientX <= bounds.right &&
                  event.clientY >= bounds.top &&
                  event.clientY <= bounds.bottom
                )
                  add(
                    start.item,
                    (event.clientX - bounds.left) / bounds.width,
                    (event.clientY - bounds.top) / bounds.height
                  )
                drag.current = null
                setPreview(null)
                if (lid.current) delete lid.current.dataset.dropTarget
                if (event.currentTarget.hasPointerCapture(event.pointerId))
                  event.currentTarget.releasePointerCapture(event.pointerId)
              }}
              onPointerCancel={() => {
                drag.current = null
                setPreview(null)
                if (lid.current) delete lid.current.dataset.dropTarget
              }}
              onClick={(event) => {
                if (!dragged.current || event.detail === 0)
                  add({ asset, label })
              }}
            >
              <img
                src={`/stickers/${asset}.svg`}
                alt=""
                draggable={false}
                loading="lazy"
              />
              <span>{label}</span>
            </button>
          ))}
        </div>
        <footer>{DESK_STICKERS.length} cutouts · made to be moved</footer>
        <span role="status" className="sr-only">
          {announcement}
        </span>
      </aside>
      {preview && (
        <div
          ref={ghost}
          className={styles.dragGhost}
          style={{ left: drag.current?.x, top: drag.current?.y }}
          aria-hidden
        >
          <img src={`/stickers/${preview.asset}.svg`} alt="" />
        </div>
      )}
    </>,
    document.body
  )
}
