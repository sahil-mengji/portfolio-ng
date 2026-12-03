"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { ShowcaseHand } from "./showcase-hand"
import { assetPath } from "./showcase-presentation"
import styles from "./showcase.module.css"

type Props = {
  src: string
  type: string
  title: string
  interactive?: boolean
  held?: boolean
  priority?: boolean
}
function ScreenImage({
  src,
  title,
  interactive,
  priority,
}: Pick<Props, "src" | "title" | "interactive" | "priority">) {
  const window = useRef<HTMLDivElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    setFailed(false)
    setLoaded(false)
  }, [src])
  useEffect(() => {
    const node = window.current
    if (!node) return
    const measure = () => {
      const img = image.current
      if (!img?.naturalWidth) return
      const travel = Math.max(
        0,
        (node.clientWidth * img.naturalHeight) / img.naturalWidth -
          node.clientHeight
      )
      node.style.setProperty("--screen-travel", `${Math.round(travel)}px`)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [loaded, src])
  return (
    <div
      ref={window}
      className={styles.screenWindow}
      data-interactive={interactive}
      tabIndex={interactive ? 0 : undefined}
      aria-label={
        interactive ? `${title} screen. Scroll to explore.` : undefined
      }
    >
      {failed ? (
        <div className={styles.previewFallback}>
          <span>{title.slice(0, 2)}</span>
          <strong>{title}</strong>
        </div>
      ) : (
        <Image
          ref={image}
          src={assetPath(src)}
          alt={`${title} interface`}
          width={1200}
          height={900}
          sizes={
            interactive
              ? "(max-width: 767px) 85vw, 65vw"
              : "(max-width: 639px) 80vw, 42vw"
          }
          unoptimized={!assetPath(src).startsWith("/")}
          loading={priority ? "eager" : "lazy"}
          className={styles.screenImage}
          data-loaded={loaded}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          draggable={false}
        />
      )}
    </div>
  )
}
export function ShowcaseMockup({
  src,
  type,
  title,
  interactive = false,
  held = true,
  priority = false,
}: Props) {
  const mobile = type === "mobile",
    logo = type === "logo"
  const variant = mobile ? "phone" : logo ? "print" : "laptop"
  const [logoFailed, setLogoFailed] = useState(false)
  useEffect(() => setLogoFailed(false), [src])
  return (
    <div
      className={styles.mockupStage}
      data-device={variant}
      data-interactive={interactive}
      data-held={held}
    >
      <div className={styles.stageLight} aria-hidden />
      {held && <ShowcaseHand variant={variant} />}
      {mobile ? (
        <div className={styles.mobileDevice}>
          <span className={styles.phoneButton} aria-hidden />
          <div className={styles.phoneGlass}>
            <ScreenImage
              src={src}
              title={title}
              interactive={interactive}
              priority={priority}
            />
            <span className={styles.phoneIsland} aria-hidden />
            <span className={styles.homeIndicator} aria-hidden />
          </div>
        </div>
      ) : logo ? (
        <div className={styles.identityPrint}>
          <span className={styles.printEdition}>IDENTITY STUDY / SM</span>
          {logoFailed ? (
            <strong className={styles.identityFallback}>{title}</strong>
          ) : (
            <Image
              src={assetPath(src)}
              alt={`${title} identity`}
              width={700}
              height={700}
              sizes="(max-width: 639px) 60vw, 35vw"
              unoptimized={!assetPath(src).startsWith("/")}
              onError={() => setLogoFailed(true)}
              draggable={false}
            />
          )}
          <span className={styles.printTitle}>
            {title}
            <span>DESIGNED TO BE REMEMBERED</span>
          </span>
        </div>
      ) : (
        <div className={styles.laptopDevice}>
          <div className={styles.laptopLid}>
            <span className={styles.webcam} aria-hidden />
            <ScreenImage
              src={src}
              title={title}
              interactive={interactive}
              priority={priority}
            />
          </div>
          <div className={styles.laptopBase} aria-hidden>
            <span />
          </div>
          <div className={styles.laptopShadow} aria-hidden />
        </div>
      )}
      {held && <ShowcaseHand variant={variant} foreground />}
      {interactive && !logo && (
        <span className={styles.scrollHint}>SCROLL THE SCREEN ↕</span>
      )}
    </div>
  )
}
