"use client"
import { useSearchParams } from "next/navigation"
import { showcaseItems } from "./showcase-presentation"
import { ShowcaseCard } from "./showcase-card"
import { useShowcaseSheet } from "./showcase-sheet-context"
import styles from "./showcase.module.css"
export function ShowcaseGrid() {
  const active = useSearchParams().get("type")
  const { openSheet } = useShowcaseSheet()
  const items = showcaseItems.flatMap((item) => {
    if (!active) return [item]
    const photo = item.photos?.find(
      (photo) =>
        photo.type === active || (active === "desktop" && photo.type === "web")
    )
    return photo
      ? [{ ...item, img: photo.url, type: photo.type || active }]
      : []
  })
  return (
    <section aria-label="Selected projects" className={styles.projectGrid}>
      {items.map((item) => (
        <ShowcaseCard
          key={`${item.id}-${active}`}
          data={item}
          onClick={() => openSheet(item)}
        />
      ))}
      {!items.length && (
        <p className={styles.empty}>
          No projects in this collection yet. Try another filter.
        </p>
      )}
    </section>
  )
}
