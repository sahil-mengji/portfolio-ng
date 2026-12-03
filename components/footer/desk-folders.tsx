"use client"

import { useEffect, useRef, useState, type RefObject } from "react"
import { createPortal } from "react-dom"
import { DESK_STICKERS } from "./desk-sticker-library"
import styles from "./desk-workshop.module.css"

export function DeskFolders({
  onOpenStickers,
  stickerButton,
}: {
  onOpenStickers: () => void
  stickerButton: RefObject<HTMLButtonElement | null>
}) {
  const [documents, setDocuments] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (documents) dialog.current?.showModal()
  }, [documents])
  const close = () => {
    setDocuments(false)
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }))
  }
  return (
    <>
      <button
        ref={stickerButton}
        type="button"
        className={styles.deskFolder}
        onClick={onOpenStickers}
        aria-label="Open sticker collection"
      >
        <span className={styles.folderBack} />
        <span className={styles.folderPaper} />
        <span className={styles.folderFace}>
          <strong>
            STICKER
            <br />
            ARCHIVE
          </strong>
          <span>{DESK_STICKERS.length} CUTOUTS / OPEN ↗</span>
        </span>
        <img
          className={styles.folderSticker}
          src="/stickers/phishing-club.svg"
          alt=""
        />
      </button>
      <button
        ref={opener}
        type="button"
        className={`${styles.deskFolder} ${styles.documentFolder}`}
        onClick={() => setDocuments(true)}
        aria-label="Open documents folder"
        aria-haspopup="dialog"
      >
        <span className={styles.folderBack} />
        <span className={styles.folderPaper} />
        <span className={styles.folderFace}>
          <strong>
            FIELD
            <br />
            NOTES
          </strong>
          <span>DOCUMENTS / 03</span>
        </span>
        <img
          className={styles.folderSticker}
          src="/stickers/make-something.svg"
          alt=""
        />
      </button>
      {documents &&
        createPortal(
          <dialog
            ref={dialog}
            className={styles.documentDialog}
            aria-label="Desk documents"
            onCancel={(event) => {
              event.preventDefault()
              close()
            }}
            onClick={(event) => {
              if (event.target === event.currentTarget) close()
            }}
          >
            <header>
              <h2>Field notes</h2>
              <button type="button" onClick={close}>
                Close ×
              </button>
            </header>
            <a href="/resume.png" target="_blank" rel="noopener noreferrer">
              ▤ Profile sheet <span>IMAGE ↗</span>
            </a>
            <a href="/projects">
              ▤ Selected projects <span>PROJECT ARCHIVE ↗</span>
            </a>
            <a href="/blogs">
              ▤ Notes & writing <span>READ ↗</span>
            </a>
          </dialog>,
          document.body
        )}
    </>
  )
}
