"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import { useElementActivity } from "@/hooks/use-element-activity"
import { assetPath } from "./showcase-presentation"
import styles from "./showcase.module.css"

type Props = {
  src: string
  type: string
  title: string
  interactive?: boolean
  photos?: { url: string; type?: string }[]
  priority?: boolean
}
function ScreenImage({
  src,
  title,
  interactive,
  priority,
}: Pick<Props, "src" | "title" | "interactive" | "priority">) {
  const viewport = useRef<HTMLDivElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    setFailed(false)
    setLoaded(false)
  }, [src])
  useEffect(() => {
    const node = viewport.current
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
      ref={viewport}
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
function ScreenSlideshow({
  src,
  photos,
  type,
  title,
  interactive,
  priority,
}: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const { animated } = useElementActivity(ref)
  const slides = useMemo(
    () =>
      Array.from(
        new Set([
          src,
          ...(photos ?? [])
            .filter(
              (photo) =>
                photo.type === type ||
                (["desktop", "web"].includes(type) &&
                  ["desktop", "web"].includes(photo.type ?? ""))
            )
            .map((photo) => photo.url),
        ])
      ),
    [src, photos, type]
  )
  const [step, setStep] = useState(0)
  useEffect(() => {
    setStep(0)
  }, [src, type])
  useEffect(() => {
    if (!animated || interactive || slides.length < 2) return
    const timer = window.setInterval(() => setStep((value) => value + 1), 5800)
    return () => window.clearInterval(timer)
  }, [animated, interactive, slides.length])
  const index = step % slides.length
  return (
    <div ref={ref} className={styles.slideshow}>
      {step > 0 && slides.length > 1 && (
        <div key={step - 1} className={styles.slideFrame} aria-hidden>
          <ScreenImage src={slides[(step - 1) % slides.length]} title={title} />
        </div>
      )}
      <div key={step} className={styles.slideFrame}>
        <ScreenImage
          src={slides[index]}
          title={title}
          interactive={interactive}
          priority={priority}
        />
      </div>
      {slides.length > 1 && (
        <div className={styles.slideProgress} aria-hidden>
          {slides.map((slide, i) => (
            <span key={slide} data-active={i === index} />
          ))}
        </div>
      )}
    </div>
  )
}
export function ShowcaseMockup({
  src,
  type,
  title,
  interactive = false,
  photos,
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
    >
      <div className={styles.stageLight} aria-hidden />
      {mobile ? (
        <div className={styles.mobileDevice}>
          <span className={styles.phoneButton} aria-hidden />
          <div className={styles.phoneGlass}>
            <ScreenSlideshow
              photos={photos}
              type={type}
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
            <ScreenSlideshow
              photos={photos}
              type={type}
              src={src}
              title={title}
              interactive={interactive}
              priority={priority}
            />
          </div>
          <div className={styles.keyboardDeck} aria-hidden>
            <span />
            <i />
          </div>
          <div className={styles.laptopBase} aria-hidden>
            <span />
          </div>
          <div className={styles.laptopShadow} aria-hidden />
        </div>
      )}
      {interactive && !logo && (
        <span className={styles.scrollHint}>SCROLL THE SCREEN ↕</span>
      )}
    </div>
  )
}
