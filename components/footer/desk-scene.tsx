"use client"
import { useCallback, useEffect, useRef, useState } from "react"
import { RotateCcw } from "lucide-react"
import AdaptiveDraftingGridBackground from "@/components/AdaptiveDraftingGridBackground"
import { DinoGame, type DinoGameHandle } from "./dino-game"
import styles from "./desk-scene.module.css"
import { DINO_BODY, DINO_LEGS } from "./dino-sprite"
import { DeskMemories } from "./desk-memories"
import { DraggableSticker } from "./draggable-sticker"
import { DeskFolders } from "./desk-folders"
import { StickerTray } from "./sticker-tray"
import {
  DESK_STICKERS,
  INITIAL_STICKERS,
  type LaptopSticker,
  type StickerPlacement,
} from "./desk-sticker-library"

export function FooterDeskScene() {
  const [playing, setPlaying] = useState(false)
  const [trayOpen, setTrayOpen] = useState(false)
  const [stickers, setStickers] = useState<LaptopSticker[]>(INITIAL_STICKERS)
  const [restored, setRestored] = useState(false)
  const scene = useRef<HTMLDivElement>(null)
  const lid = useRef<HTMLDivElement>(null)
  const trayButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(
        localStorage.getItem("desk-laptop-stickers-v1") || "null"
      )
      if (
        Array.isArray(saved) &&
        saved.length <= 100 &&
        saved.some((item) => item?.asset === "dino")
      ) {
        const valid = saved.filter(
          (item): item is LaptopSticker =>
            !!item &&
            typeof item.key === "string" &&
            typeof item.label === "string" &&
            (item.asset === "dino" ||
              DESK_STICKERS.some(([id]) => id === item.asset)) &&
            [item.x, item.y, item.width, item.rotation].every(
              Number.isFinite
            ) &&
            item.width >= 8 &&
            item.width <= 45 &&
            item.x >= 0 &&
            item.x <= 95 &&
            item.y >= 0 &&
            item.y <= 95
        )
        if (valid.some((item) => item.asset === "dino")) setStickers(valid)
      }
    } catch {
      /* A fresh arrangement works without storage. */
    }
    setRestored(true)
  }, [])
  useEffect(() => {
    if (restored) {
      try {
        localStorage.setItem(
          "desk-laptop-stickers-v1",
          JSON.stringify(stickers)
        )
      } catch {
        /* Storage is optional. */
      }
    }
  }, [stickers, restored])
  useEffect(() => {
    const node = scene.current
    if (!node) return
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (reduceMotion.matches) {
      node.style.setProperty("--footer-parallax", "0px")
      return
    }

    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const rect = node.getBoundingClientRect()
        const progress = Math.max(
          0,
          Math.min(1, (window.innerHeight - rect.top) / (window.innerHeight + rect.height)),
        )
        node.style.setProperty(
          "--footer-parallax",
          `${((0.5 - progress) * 120).toFixed(1)}px`,
        )
      })
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [])
  const closeTray = useCallback(() => {
    setTrayOpen(false)
    requestAnimationFrame(() =>
      trayButton.current?.focus({ preventScroll: true })
    )
  }, [])
  const updateSticker = (key: string, placement: StickerPlacement) =>
    setStickers((items) =>
      items.map((item) => (item.key === key ? { ...item, ...placement } : item))
    )
  const game = useRef<DinoGameHandle>(null)
  const sticker = useRef<HTMLButtonElement>(null)
  return (
    <div
      ref={scene}
      className={styles.scene}
      data-playing={playing}
      aria-label="Sahil Mengji’s desk and dinosaur game"
    >
      {playing && (
        <button
          type="button"
          className={styles.backButton}
          onClick={() => game.current?.exit()}
        >
          ← Back to table
        </button>
      )}
      {!playing && (
        <button
          type="button"
          className={styles.resetStickers}
          onClick={() => setStickers(INITIAL_STICKERS)}
          aria-label="Reset laptop stickers"
          title="Reset stickers"
        >
          <RotateCcw size={15} aria-hidden="true" />
          <span>Reset stickers</span>
        </button>
      )}
      <div className={styles.overhead}>
        <div className={styles.tableTop} aria-hidden />
        <div className={styles.matSlab} aria-hidden>
          <div className={styles.cuttingMat}>
            <div className={styles.matGridInset}>
              <AdaptiveDraftingGridBackground
                contained
                majorEvery={5}
                cellSize={20}
                margin={60}
                bgColor="var(--mat-paper)"
                inkColor="var(--mat-ink)"
                showArcs
                showAngles
              />
            </div>
            <span className={styles.matLabel}>STUDIO / CUTTING MAT — A2</span>
          </div>
        </div>
        <div className={styles.frontDesk} aria-hidden />
        <DeskMemories playing={playing} />
        <DeskFolders
          stickerButton={trayButton}
          onOpenStickers={() => {
            if (!playing) setTrayOpen(true)
          }}
        />
        <div className={styles.laptop}>
          <div className={styles.keyboardBase} aria-hidden>
            <div className={styles.keyboardKeys}>
              {[0, 1, 2, 3, 4].map((row) => (
                <div className={styles.keyRow} key={row}>
                  {Array.from({ length: row === 4 ? 7 : 14 }, (_, key) => (
                    <span
                      key={key}
                      className={
                        row === 4 && key === 3 ? styles.spacebar : undefined
                      }
                    />
                  ))}
                </div>
              ))}
            </div>
            <div className={styles.trackpad} />
            <div className={styles.frontLip} />
          </div>
          <div className={styles.lid}>
            <div ref={lid} className={styles.topLaptop} inert={playing}>
              <div className={styles.laptopMark} aria-hidden>
                ✳
              </div>
              {stickers.map((item) => (
                <DraggableSticker
                  key={item.key}
                  buttonRef={item.asset === "dino" ? sticker : undefined}
                  className={`${styles.placedSticker} ${item.asset === "dino" ? styles.dinoSticker : ""}`}
                  label={item.label}
                  initialPlacement={item}
                  onPlacementChange={(placement) =>
                    updateSticker(item.key, placement)
                  }
                  onRemove={
                    item.asset === "dino"
                      ? undefined
                      : () =>
                          setStickers((items) =>
                            items.filter((current) => current.key !== item.key)
                          )
                  }
                  onActivate={
                    item.asset === "dino"
                      ? () => game.current?.start()
                      : undefined
                  }
                >
                  {item.asset === "dino" ? (
                    <svg viewBox="-5 -5 54 67" aria-hidden>
                      <path d={DINO_BODY} />
                      <path d={DINO_LEGS[2]} />
                      <rect x="27" y="4" width="2" height="2" fill="#e3ff99" />
                      <text x="22" y="58" textAnchor="middle">
                        PLAY ↗
                      </text>
                    </svg>
                  ) : (
                    <img
                      src={`/stickers/${item.asset}.svg`}
                      alt=""
                      draggable={false}
                    />
                  )}
                </DraggableSticker>
              ))}
            </div>
            <div className={styles.screenLid} inert={!playing}>
              <span className={styles.camera} aria-hidden />
              <div className={styles.screen}>
                <span className={styles.screenTitle} aria-hidden>
                  DINO / AFTER HOURS
                </span>
                <div className={styles.game}>
                  <DinoGame
                    ref={game}
                    showExitControl={false}
                    onPrepare={() => {
                      setTrayOpen(false)
                      setPlaying(true)
                    }}
                    onExit={() => {
                      setPlaying(false)
                      requestAnimationFrame(() =>
                        sticker.current?.focus({ preventScroll: true })
                      )
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {trayOpen && !playing && (
        <StickerTray
          lid={lid}
          onClose={closeTray}
          onPlace={(item) => setStickers((items) => [...items, item])}
        />
      )}
    </div>
  )
}
