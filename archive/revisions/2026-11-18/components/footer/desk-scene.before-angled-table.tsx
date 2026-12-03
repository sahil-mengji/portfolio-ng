"use client"
import { useRef, useState } from "react"
import { SiteFooterInteractiveLogotype } from "@/components/site-footer-brand"
import AdaptiveDraftingGridBackground from "@/components/AdaptiveDraftingGridBackground"
import { DinoGame, type DinoGameHandle } from "./dino-game"
import styles from "./desk-scene.module.css"
import { DINO_BODY, DINO_LEGS } from "./dino-sprite"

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
      </div>
      <div className={styles.frontDesk} aria-hidden />
      {playing && (
        <button
          type="button"
          className={styles.backButton}
          onClick={() => game.current?.exit()}
        >
          ← Back to table
        </button>
      )}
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
        </div>
        <div className={styles.lid}>
          <div className={styles.topLaptop} inert={playing}>
            <div className={styles.laptopMark} aria-hidden>
              ✳
            </div>
            <img
              className={styles.springSticker}
              src="/stickers/spring-loaded.svg"
              alt=""
            />
            <img
              className={styles.triangleSticker}
              src="/stickers/asterisk-triangle.svg"
              alt=""
            />
            <img
              className={styles.fpsSticker}
              src="/stickers/24-fps.svg"
              alt=""
            />
            <button
              ref={sticker}
              type="button"
              className={styles.dinoSticker}
              onClick={() => game.current?.start()}
              aria-label="Play dinosaur game"
            >
              <svg viewBox="-5 -5 54 67" aria-hidden>
                <path d={DINO_BODY} />
                <path d={DINO_LEGS[2]} />
                <rect x="27" y="4" width="2" height="2" fill="#e3ff99" />
                <text x="22" y="58" textAnchor="middle">
                  PLAY ↗
                </text>
              </svg>
            </button>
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
        <div className={styles.frontLip} aria-hidden />
      </div>
    </div>
  )
}
