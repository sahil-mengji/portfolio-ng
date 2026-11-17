"use client"
import { useState } from "react"
import { SiteFooterInteractiveLogotype } from "@/components/site-footer-brand"
import { DinoGame } from "./dino-game"
import styles from "./desk-scene.module.css"

export function FooterDeskScene() {
  const [playing, setPlaying] = useState(false)
  return (
    <div
      className={styles.scene}
      data-playing={playing}
      aria-label="Sahil Mengji’s desk and dinosaur game"
    >
      <div className={styles.wallName} aria-hidden>
        <SiteFooterInteractiveLogotype wall stacked />
      </div>
      <div className={styles.game}>
        <DinoGame
          onPrepare={() => setPlaying(true)}
          onExit={() => setPlaying(false)}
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
          <g className={styles.laptopLid}>
            {/* Laptop: beveled display, recessed panel, keyboard, trackpad and front lip. */}
            <path
              d="M444 195h392q18 0 18 18v278H426V213q0-18 18-18Z"
              fill="url(#laptop-rim)"
              stroke="#4d5964"
              strokeWidth="2"
            />
            <path
              d="M445 201h390q12 0 12 13v272H433V214q0-13 12-13Z"
              fill="#11171d"
            />
            <rect
              x="443"
              y="218"
              width="394"
              height="250"
              rx="3"
              fill="#17222a"
            />
            <circle cx="640" cy="209" r="2" fill="#70857d" />
            <rect x="443" y="218" width="394" height="23" fill="#24313a" />
            <circle cx="456" cy="230" r="3" fill="#ef9a8b" />
            <circle cx="467" cy="230" r="3" fill="#e4c680" />
            <circle cx="478" cy="230" r="3" fill="#97bc93" />
            <text
              x="629"
              y="233"
              fill="#cad5d9"
              fontFamily="monospace"
              fontSize="8"
            >
              sahil / studio
            </text>
            <rect
              x="452"
              y="250"
              width="127"
              height="208"
              rx="4"
              fill="#202f38"
            />
            <circle cx="478" cy="276" r="13" fill="var(--accent)" />
            <text
              x="470"
              y="279"
              fill="var(--accent-foreground)"
              fontFamily="Arial,sans-serif"
              fontSize="9"
              fontWeight="700"
            >
              SM
            </text>
            <text
              x="463"
              y="313"
              fill="#eff4ee"
              fontFamily="Arial,sans-serif"
              fontSize="16"
              fontWeight="700"
            >
              Design.
            </text>
            <text
              x="463"
              y="334"
              fill="#eff4ee"
              fontFamily="Arial,sans-serif"
              fontSize="16"
              fontWeight="700"
            >
              Build.
            </text>
            <text
              x="463"
              y="355"
              fill="#eff4ee"
              fontFamily="Arial,sans-serif"
              fontSize="16"
              fontWeight="700"
            >
              Repeat.
            </text>
            <path
              d="M464 380h83m-83 8h69m-69 8h76"
              stroke="#a0b2bd"
              strokeOpacity=".4"
              strokeWidth="3"
            />
            <rect
              x="463"
              y="419"
              width="72"
              height="22"
              rx="11"
              fill="var(--accent)"
            />
            <text
              x="475"
              y="433"
              fill="var(--accent-foreground)"
              fontFamily="Arial,sans-serif"
              fontSize="8"
              fontWeight="700"
            >
              LET’S MAKE
            </text>
            <rect
              x="589"
              y="250"
              width="237"
              height="19"
              rx="3"
              fill="#24343e"
            />
            <text
              x="600"
              y="263"
              fill="#acbdc5"
              fontFamily="monospace"
              fontSize="8"
            >
              hello-world.tsx
            </text>
            <g fontFamily="monospace" fontSize="9">
              <text x="600" y="295" fill="#b6a4e7">
                export default
              </text>
              <text x="680" y="295" fill="#d4dedf">
                function Studio() {"{"}
              </text>
              <text x="610" y="315" fill="#b6a4e7">
                return (
              </text>
              <text x="623" y="335" fill="#9ccbc1">
                {'<ideas curiosity="always">'}
              </text>
              <text x="636" y="355" fill="#d6d9d1">
                make something good.
              </text>
              <text x="623" y="375" fill="#9ccbc1">
                {"</ideas>"}
              </text>
              <text x="610" y="395" fill="#b6a4e7">
                );
              </text>
              <text x="600" y="415" fill="#d4dedf">
                {"}"}
              </text>
            </g>
            <circle cx="603" cy="444" r="3" fill="#a6c89a" />
            <text
              x="614"
              y="447"
              fill="#9eafb7"
              fontFamily="monospace"
              fontSize="7"
            >
              All systems curious.
            </text>
            <rect
              x="443"
              y="218"
              width="394"
              height="250"
              rx="3"
              fill="url(#screen-glare)"
            />
          </g>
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
