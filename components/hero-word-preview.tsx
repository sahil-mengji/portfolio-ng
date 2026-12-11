"use client"

import Image from "next/image"
import Link from "next/link"
import { createPortal } from "react-dom"
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react"
import { ArrowUpRight, X } from "lucide-react"
import styles from "./hero-word-preview.module.css"

type Kind = "identity" | "work" | "palette" | "grid" | "type"

const CONTENT: Record<
  Kind,
  {
    label: string
    title: string
    description: string
    href?: string
    link?: string
  }
> = {
  identity: {
    label: "THE HUMAN BEHIND THE PIXELS",
    title: "Sahil Mengji",
    description:
      "Designer, developer, and a little too particular about the details.",
  },
  work: {
    label: "SELECTED WORK / 01",
    title: "Ideas, made tangible.",
    description: "Interfaces, identities, and tools built with care.",
    href: "/showcase",
    link: "Explore the work",
  },
  palette: {
    label: "ONE COLOR. A WHOLE SYSTEM.",
    title: "Everything is connected.",
    description:
      "The color picker below sets the mood. Surfaces, text, and details follow along.",
  },
  grid: {
    label: "ORDER WITH A LITTLE PLAY",
    title: "A place for everything.",
    description:
      "A grid gives the work a rhythm. The interesting bits can break it.",
    href: "/showcase",
    link: "See it in practice",
  },
  type: {
    label: "TYPE SPECIMEN / Aa",
    title: "Form follows feeling.",
    description: "Expressive headlines. Quiet details. A voice at every size.",
  },
}

function PreviewArt({ kind }: { kind: Kind }) {
  if (kind === "identity")
    return (
      <div className={styles.identityArt}>
        <Image
          src="/profile.jpg"
          alt="Sahil Mengji"
          width={140}
          height={140}
          sizes="100px"
        />
        <span>
          Designer
          <br />
          <i>×</i> developer
        </span>
      </div>
    )
  if (kind === "work")
    return (
      <div className={styles.workArt}>
        <div>
          <Image
            src="/projects/postgrad/1.png"
            alt="Postgrad interface preview"
            width={440}
            height={280}
            sizes="230px"
          />
        </div>
        <div>
          <Image
            src="/projects/ace/1.png"
            alt="ACE interface preview"
            width={440}
            height={280}
            sizes="160px"
          />
        </div>
      </div>
    )
  if (kind === "palette")
    return (
      <div className={styles.paletteArt} aria-hidden>
        {[
          "var(--foreground)",
          "var(--accent)",
          "var(--muted)",
          "var(--background)",
          "var(--foreground)",
        ].map((color, i) => (
          <span key={i} style={{ background: color }}>
            <i>{["INK", "ACCENT", "SOFT", "PAPER", "TYPE"][i]}</i>
          </span>
        ))}
      </div>
    )
  if (kind === "grid")
    return (
      <div className={styles.gridArt} aria-hidden>
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i}>{String(i + 1).padStart(2, "0")}</span>
        ))}
      </div>
    )
  return (
    <div className={styles.typeArt} aria-hidden>
      <span>
        Aa<span>↗</span>
      </span>
      <small>INSTRUMENT SERIF / GEIST MONO</small>
    </div>
  )
}

type AnchorMetrics = {
  left: number
  top: number
  width: number
  height: number
  font: string
  letterSpacing: string
  textTransform: React.CSSProperties["textTransform"]
  color: string
}

/** A shared, viewport-clamped preview for hero text. No pointer-move render loop. */
export function HeroWordPreview({
  kind,
  children,
  name = false,
}: {
  kind: Kind
  children: ReactNode
  name?: boolean
}) {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const popup = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const suppressFocus = useRef(false)
  const [open, setOpen] = useState(false)
  const [anchor, setAnchor] = useState<AnchorMetrics | null>(null)
  const reduced = useReducedMotion()

  const targetLeft = useMotionValue(16)
  const targetTop = useMotionValue(16)
  const tooltipLeft = useSpring(targetLeft, {
    stiffness: 190,
    damping: 25,
    mass: 0.8,
  })
  const tooltipTop = useSpring(targetTop, {
    stiffness: 190,
    damping: 25,
    mass: 0.8,
  })
  const tiltTarget = useMotionValue(0)
  const rotateZ = useSpring(tiltTarget, {
    stiffness: 125,
    damping: 15,
    mass: 0.85,
  })

  const lastPointer = useRef<{ x: number; y: number } | null>(null)
  const pointerActive = useRef(false)
  const tiltDecay = useRef<ReturnType<typeof setTimeout> | null>(null)
  const data = CONTENT[kind]

  const close = () => {
    setOpen(false)
    if (document.activeElement !== trigger.current) {
      suppressFocus.current = true
      trigger.current?.focus({ preventScroll: true })
    }
  }

  const cancelClose = () => {
    if (timer.current) clearTimeout(timer.current)
  }

  const show = () => {
    cancelClose()
    setOpen(true)
  }

  const hide = () => {
    cancelClose()
    timer.current = setTimeout(() => setOpen(false), 180)
  }

  const followPointer = (event: React.PointerEvent<HTMLButtonElement>) => {
    const card = popup.current
    const cardWidth = card?.offsetWidth ?? 300
    const cardHeight = card?.offsetHeight ?? 240
    const maxLeft = Math.max(12, window.innerWidth - cardWidth - 12)
    const maxTop = Math.max(12, window.innerHeight - cardHeight - 12)

    const left = Math.max(12, Math.min(maxLeft, event.clientX - cardWidth / 2))
    const belowTop = event.clientY + 20
    const top =
      belowTop + cardHeight <= window.innerHeight - 12
        ? belowTop
        : Math.max(12, Math.min(maxTop, event.clientY - cardHeight - 18))

    targetLeft.set(left)
    targetTop.set(top)

    const previous = lastPointer.current
    if (previous) {
      const dx = event.clientX - previous.x
      const dy = event.clientY - previous.y
      tiltTarget.set(Math.max(-8, Math.min(8, dx * 0.32 - dy * 0.08)))
    }
    lastPointer.current = { x: event.clientX, y: event.clientY }
    if (tiltDecay.current) clearTimeout(tiltDecay.current)
    tiltDecay.current = setTimeout(() => tiltTarget.set(0), 110)
  }

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
      if (tiltDecay.current) clearTimeout(tiltDecay.current)
    },
    []
  )

  // Lift the hovered word's host out of any ancestor stacking context (opacity,
  // filter, clip-path, transform, explicit z-index) so it can sit above the
  // blur backdrop while the preview card stays on top.
  useEffect(() => {
    const host = trigger.current?.closest<HTMLElement>(
      "p, h1, h2, h3, h4, h5, li"
    )
    if (!host || !open) {
      if (host) delete host.dataset.heroPreviewActive
      return
    }

    host.dataset.heroPreviewActive = "true"
    const raised: {
      element: HTMLElement
      zIndex: string
      position: string
    }[] = []

    let node: HTMLElement | null = host
    while (node && node !== document.body) {
      const style = window.getComputedStyle(node)
      const createsStackingContext =
        node === host ||
        style.zIndex !== "auto" ||
        style.transform !== "none" ||
        style.filter !== "none" ||
        style.backdropFilter !== "none" ||
        style.perspective !== "none" ||
        style.clipPath !== "none" ||
        style.isolation === "isolate" ||
        Number(style.opacity) < 1

      if (createsStackingContext) {
        raised.push({
          element: node,
          zIndex: node.style.zIndex,
          position: node.style.position,
        })
        if (style.position === "static") {
          node.style.position = "relative"
        }
        node.style.zIndex = "119"
      }
      node = node.parentElement
    }

    return () => {
      delete host.dataset.heroPreviewActive
      for (const { element, zIndex, position } of raised) {
        element.style.zIndex = zIndex
        element.style.position = position
      }
    }
  }, [open])

  useLayoutEffect(() => {
    if (!open) {
      setAnchor(null)
      return
    }

    const place = () => {
      if (!trigger.current || !popup.current) return
      const rect = trigger.current.getBoundingClientRect()
      if (rect.bottom < 0 || rect.top > window.innerHeight) {
        setOpen(false)
        return
      }

      const computed = window.getComputedStyle(trigger.current)
      const card = popup.current.getBoundingClientRect()
      const width = Math.min(300, window.innerWidth - 32)
      const left = Math.max(
        16,
        Math.min(
          window.innerWidth - width - 16,
          rect.left + rect.width / 2 - width / 2
        )
      )
      const top =
        rect.bottom + 16 + card.height < window.innerHeight - 16
          ? rect.bottom + 16
          : Math.max(16, rect.top - card.height - 16)

      if (!pointerActive.current) {
        targetLeft.set(left)
        targetTop.set(top)
      }

      setAnchor({
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        font: computed.font,
        letterSpacing: computed.letterSpacing,
        textTransform:
          computed.textTransform as React.CSSProperties["textTransform"],
        color: computed.color,
      })
    }

    place()
    const observer = new ResizeObserver(place)
    if (popup.current) observer.observe(popup.current)

    const dismiss = (event: PointerEvent) => {
      if (
        !trigger.current?.contains(event.target as Node) &&
        !popup.current?.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }

    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") close()
    }

    window.addEventListener("resize", place)
    window.addEventListener("scroll", place, true)
    document.addEventListener("pointerdown", dismiss)
    document.addEventListener("keydown", escape)

    return () => {
      observer.disconnect()
      window.removeEventListener("resize", place)
      window.removeEventListener("scroll", place, true)
      document.removeEventListener("pointerdown", dismiss)
      document.removeEventListener("keydown", escape)
    }
  }, [open, targetLeft, targetTop])

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={`${styles.word} ${name ? styles.name : ""}`}
        data-open={open}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-haspopup="dialog"
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") {
            pointerActive.current = true
            show()
            followPointer(event)
          }
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") {
            pointerActive.current = false
            hide()
            lastPointer.current = null
            tiltTarget.set(0)
          }
        }}
        onPointerMove={(event) => {
          if (event.pointerType === "mouse") followPointer(event)
        }}
        onFocus={() => {
          if (suppressFocus.current) {
            suppressFocus.current = false
            return
          }
          if (trigger.current?.matches(":focus-visible")) show()
        }}
        onBlur={(event) => {
          if (!popup.current?.contains(event.relatedTarget as Node)) hide()
        }}
        onClick={() => {
          cancelClose()
          if (window.matchMedia("(hover: none)").matches) {
            setOpen((value) => !value)
          } else {
            show()
          }
        }}
      >
        <span className={styles.wordHighlight}>{children}</span>
        <span className={styles.selection} aria-hidden>
          <i />
          <i />
          <i />
          <i />
          <small>SELECT</small>
        </span>
      </button>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                key="hero-preview-layer"
                className={styles.portalLayer}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduced ? 0 : 0.2 }}
              >
                <div aria-hidden="true" className={styles.backdrop} />

                {anchor && (
                  <span
                    aria-hidden="true"
                    className={`${styles.word} ${name ? styles.name : ""} ${styles.portalWord}`}
                    style={{
                      left: anchor.left,
                      top: anchor.top,
                      width: anchor.width,
                      height: anchor.height,
                      font: anchor.font,
                      letterSpacing: anchor.letterSpacing,
                      textTransform: anchor.textTransform,
                      color: anchor.color,
                    }}
                  >
                    <span className={styles.wordHighlight}>{children}</span>
                    <span className={styles.selection}>
                      <i />
                      <i />
                      <i />
                      <i />
                      <small>
                        {`${Math.round(anchor.width)} × ${Math.round(anchor.height)}`}
                      </small>
                    </span>
                  </span>
                )}

                <motion.div
                  ref={popup}
                  id={id}
                  role="dialog"
                  aria-label={data.title}
                  className={styles.preview}
                  style={{
                    left: tooltipLeft,
                    top: tooltipTop,
                    visibility: anchor ? "visible" : "hidden",
                    rotateZ: reduced ? 0 : rotateZ,
                    transformPerspective: 900,
                  }}
                  initial={{
                    opacity: 0,
                    y: reduced ? 0 : 8,
                    scale: reduced ? 1 : 0.96,
                  }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{
                    opacity: 0,
                    y: reduced ? 0 : 5,
                    scale: reduced ? 1 : 0.98,
                  }}
                  transition={{ duration: reduced ? 0 : 0.2 }}
                  onPointerEnter={cancelClose}
                  onPointerLeave={(event) => {
                    if (event.pointerType === "mouse") hide()
                  }}
                  onFocus={cancelClose}
                  onBlur={(event) => {
                    if (
                      !event.currentTarget.contains(
                        event.relatedTarget as Node
                      ) &&
                      !trigger.current?.contains(event.relatedTarget as Node)
                    ) {
                      hide()
                    }
                  }}
                >
                  <header>
                    <span>{data.label}</span>
                    <button
                      type="button"
                      aria-label="Close preview"
                      onClick={close}
                    >
                      <X size={13} />
                    </button>
                  </header>
                  <PreviewArt kind={kind} />
                  <div className={styles.caption}>
                    <h2>{data.title}</h2>
                    <p>{data.description}</p>
                    {data.href && (
                      <Link href={data.href}>
                        {data.link}
                        <ArrowUpRight size={14} />
                      </Link>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  )
}
