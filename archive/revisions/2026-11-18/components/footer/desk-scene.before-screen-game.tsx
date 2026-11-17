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
      <div className={styles.overhead} inert={playing}>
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
        <div className={styles.topLaptop}>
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
      </div>
      <div className={styles.game} inert={!playing}>
        <DinoGame
          ref={game}
          onPrepare={() => setPlaying(true)}
          onExit={() => {
            setPlaying(false)
            requestAnimationFrame(() =>
              sticker.current?.focus({ preventScroll: true })
            )
          }}
        />
      </div>
      <svg
        className={styles.art}
        viewBox="0 0 1920 600"
        fill="none"
        aria-hidden
      >
        <defs>
          <linearGradient
            id="desk-edge"
            x1="0"
            x2="0"
            y1="503"
            y2="600"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="var(--desk-front)" />
            <stop offset="1" stopColor="var(--desk-top)" />
          </linearGradient>
          <linearGradient
            id="laptop-metal"
            x1="409"
            x2="871"
            y1="489"
            y2="503"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#7a858c" />
            <stop offset=".15" stopColor="var(--desk-metal)" />
            <stop offset=".5" stopColor="#e5e8e9" />
            <stop offset=".85" stopColor="var(--desk-metal)" />
            <stop offset="1" stopColor="#6f7b82" />
          </linearGradient>
          <linearGradient
            id="laptop-rim"
            x1="424"
            y1="201"
            x2="850"
            y2="490"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#cbd1d4" />
            <stop offset=".3" stopColor="#535d67" />
            <stop offset="1" stopColor="#9ba6af" />
          </linearGradient>
          <linearGradient
            id="screen-glare"
            x1="437"
            y1="218"
            x2="678"
            y2="443"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="white" stopOpacity=".08" />
            <stop offset=".7" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <pattern
            id="desk-grain"
            width="370"
            height="47"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M-20 11q105-14 214 0t195 0M-50 32q100-13 208-1t245-1"
              stroke="var(--foreground)"
              strokeOpacity=".045"
            />
          </pattern>
        </defs>
        <rect y="503" width="1920" height="97" fill="url(#desk-edge)" />
        <rect y="503" width="1920" height="7" fill="var(--desk-top)" />
        <rect y="511" width="1920" height="89" fill="url(#desk-grain)" />
        <path d="M0 503h1920" stroke="white" strokeOpacity=".35" />
        <path d="M0 511h1920" stroke="var(--foreground)" strokeOpacity=".13" />
        <g transform="translate(320 0)">
          <ellipse
            cx="640"
            cy="503"
            rx="240"
            ry="4"
            fill="#111a20"
            opacity=".18"
          />
          <rect
            className={styles.closedLid}
            x="426"
            y="485"
            width="428"
            height="6"
            rx="2"
            fill="var(--desk-metal)"
            stroke="#7c8990"
          />
          {/* Only the thin front lip is visible from straight ahead. */}
          <rect
            x="409"
            y="489"
            width="462"
            height="14"
            rx="4"
            fill="url(#laptop-metal)"
            stroke="#76828b"
          />
          <path d="M414 491h452" stroke="#eef1f2" strokeOpacity=".55" />
          <path d="M605 490h70l-4 4h-62l-4-4Z" fill="#78858c" />
          <path d="M435 484h410" stroke="#d9dfe2" strokeOpacity=".3" />
        </g>
      </svg>
    </div>
  )
}
