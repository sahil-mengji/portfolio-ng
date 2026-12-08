"use client"

import { useEffect, useRef, useState } from "react"
import styles from "./website-screen-outro.module.css"

/** A live, scaled view of the portfolio settling into the monitor at page end. */
export function WebsiteScreenOutro() {
  const stage = useRef<HTMLElement>(null)
  const [showPreview, setShowPreview] = useState(false)

  useEffect(() => {
    const node = stage.current
    if (!node) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setShowPreview(true)
        observer.disconnect()
      },
      { rootMargin: "180px 0px", threshold: 0.05 }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={stage}
      className={styles.outro}
      aria-label="The portfolio settling into the studio monitor"
    >
      <div className={styles.artboard} data-preview-ready={showPreview}>
        <img
          className={styles.deskArt}
          src="/footer.svg"
          alt="An isometric studio desk with a monitor, keyboard, mouse, and chair"
          loading="lazy"
          draggable={false}
        />
        {showPreview && (
          <iframe
            className={styles.siteScreen}
            src="/?footer-preview=1"
            title="Live portfolio preview on the studio monitor"
            loading="lazy"
            tabIndex={0}
          />
        )}
      </div>
    </section>
  )
}
