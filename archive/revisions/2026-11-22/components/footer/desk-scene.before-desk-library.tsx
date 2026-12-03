"use client"
import { useRef, useState } from "react"
import { SiteFooterInteractiveLogotype } from "@/components/site-footer-brand"
import AdaptiveDraftingGridBackground from "@/components/AdaptiveDraftingGridBackground"
import { DinoGame, type DinoGameHandle } from "./dino-game"
import styles from "./desk-scene.module.css"
import { DINO_BODY, DINO_LEGS } from "./dino-sprite"
import { DeskMemories } from "./desk-memories"
import { DraggableSticker } from "./draggable-sticker"

export function FooterDeskScene() {
  const [playing, setPlaying] = useState(false)
  const game = useRef<DinoGameHandle>(null)
  const sticker = useRef<HTMLButtonElement>(null)
  return (
    <div
      className={styles.scene}
      data-playing={playing}
      aria-label="Sahil Mengji’s desk and dinosaur game"
    >
      <div className={styles.wallName} aria-hidden>
        <SiteFooterInteractiveLogotype wall stacked />
      </div>
      {playing && (
        <button
          type="button"
          className={styles.backButton}
          onClick={() => game.current?.exit()}
        >
          ← Back to table
        </button>
      )}
      <div className={styles.overhead}>
        <div className={styles.cuttingMat} aria-hidden>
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
          <span className={styles.matLabel}>STUDIO / CUTTING MAT — A2</span>
        </div>
        <div className={styles.frontDesk} aria-hidden />
        <DeskMemories />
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
            <div className={styles.topLaptop} inert={playing}>
              <div className={styles.laptopMark} aria-hidden>
                ✳
              </div>
              <DraggableSticker
                className={styles.springSticker}
                label="Spring loaded sticker"
              >
                <img
                  src="/stickers/spring-loaded.svg"
                  alt=""
                  draggable={false}
                />
              </DraggableSticker>
              <DraggableSticker
                className={styles.triangleSticker}
                label="Asterisk triangle sticker"
              >
                <img
                  src="/stickers/asterisk-triangle.svg"
                  alt=""
                  draggable={false}
                />
              </DraggableSticker>
              <DraggableSticker
                className={styles.fpsSticker}
                label="24 FPS sticker"
              >
                <img src="/stickers/24-fps.svg" alt="" draggable={false} />
              </DraggableSticker>
              <DraggableSticker
                buttonRef={sticker}
                className={styles.dinoSticker}
                onActivate={() => game.current?.start()}
                label="Play dinosaur game — drag to move sticker"
              >
                <svg viewBox="-5 -5 54 67" aria-hidden>
                  <path d={DINO_BODY} />
                  <path d={DINO_LEGS[2]} />
                  <rect x="27" y="4" width="2" height="2" fill="#e3ff99" />
                  <text x="22" y="58" textAnchor="middle">
                    PLAY ↗
                  </text>
                </svg>
              </DraggableSticker>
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
                    onPrepare={() => setPlaying(true)}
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
    </div>
  )
}
