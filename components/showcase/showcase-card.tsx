"use client"
import { ArrowUpRight } from "lucide-react"
import { useThemeColorContext } from "@/components/theme-provider"
import { readableInkOn } from "@/lib/color-utils"
import type { CSSProperties } from "react"
import type { ShowcaseItem } from "./showcase-presentation"
import { ShowcaseMockup } from "./showcase-mockup"
import styles from "./showcase.module.css"

export function ShowcaseCard({
  data,
  onClick,
}: {
  data: ShowcaseItem
  onClick: (element: HTMLButtonElement) => void
}) {
  const { palette, isOverridden } = useThemeColorContext()
  const tone = isOverridden ? palette.surface : data.tone
  return (
    <article
      data-kind={data.type}
      className={styles.card}
      style={
        {
          "--stage-paper": tone,
          "--stage-ink": readableInkOn(tone),
        } as CSSProperties
      }
    >
      <button
        type="button"
        className={styles.cardButton}
        onClick={(event) => onClick(event.currentTarget)}
        aria-label={`Explore ${data.shortTitle}`}
      >
        <div className={styles.cardIndex}>
          <span>
            {String(data.number).padStart(2, "0")} /{" "}
            {data.categories?.[0] || "Selected work"}
          </span>
          <span>
            {data.type === "logo"
              ? "Identity"
              : data.type === "mobile"
                ? "App design"
                : "Web experience"}
          </span>
        </div>
        <ShowcaseMockup
          photos={data.photos}
          src={data.img}
          type={data.type}
          title={data.shortTitle}
        />
        <div className={styles.cardCaption}>
          <div>
            <h2>{data.shortTitle}</h2>
            <p>{data.summary}</p>
          </div>
          <span className={styles.exploreArrow} aria-hidden>
            <ArrowUpRight size={22} />
          </span>
        </div>
      </button>
    </article>
  )
}
