import { SiteFooterInteractiveLogotype } from "@/components/site-footer-brand"
import { DinoGame } from "./dino-game"
import styles from "./desk-scene.module.css"

function Dino({
  x,
  y,
  scale = 1,
  fill = "currentColor",
}: {
  x: number
  y: number
  scale?: number
  fill?: string
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      fill={fill}
      shapeRendering="crispEdges"
    >
      <path d="M36 0h44v28H60v8h16v8H52v8h12v16H52V56h-8v20H32v12H20v8H8V84H0V72h-8V52H0v12h12v8h12V48h4V12h8V0Z" />
      <path d="M24 84v20h12v-8h-4V80M48 72v32h12v-8h-4V72" />
      <rect x="44" y="8" width="6" height="6" fill="var(--desk-wall)" />
    </g>
  )
}
/** Static desk artwork, with an independently paused game on the wall. */
export function FooterDeskScene() {
  return (
    <div
      className={styles.scene}
      aria-label="Sahil Mengji’s desk and dinosaur game"
    >
      <div className={styles.wallName} aria-hidden>
        <SiteFooterInteractiveLogotype wall />
      </div>
      <div className={styles.game}>
        <DinoGame />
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
            x1="640"
            y1="580"
            x2="640"
            y2="625"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="var(--desk-front)" />
            <stop offset="1" stopColor="var(--desk-top)" />
          </linearGradient>
          <linearGradient
            id="laptop-metal"
            x1="379"
            y1="494"
            x2="918"
            y2="533"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#757d83" />
            <stop offset=".14" stopColor="var(--desk-metal)" />
            <stop offset=".5" stopColor="#e5e8e9" />
            <stop offset=".83" stopColor="var(--desk-metal)" />
            <stop offset="1" stopColor="#666f76" />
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
            id="bottle"
            x1="236"
            x2="290"
            y1="352"
            y2="357"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="var(--desk-bottle)" />
            <stop
              offset=".35"
              stopColor="color-mix(in srgb, var(--desk-bottle) 60%, white)"
            />
            <stop offset="1" stopColor="var(--desk-bottle)" />
          </linearGradient>
          <linearGradient
            id="pot"
            x1="1024"
            x2="1110"
            y1="456"
            y2="472"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#bf8e6c" />
            <stop offset=".3" stopColor="#d5ae90" />
            <stop offset="1" stopColor="#9b6d4e" />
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
              strokeWidth="1"
            />
          </pattern>
        </defs>

        {/* A straight front edge, spanning the viewport; no visible top plane or legs. */}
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

          {/* Articulated desk lamp. */}
          <g className={styles.lamp} transform="translate(0 11)">
            <ellipse
              cx="143"
              cy="491"
              rx="53"
              ry="11"
              fill="#111a20"
              opacity=".13"
            />
            <path d="M103 483q5-16 43-16t47 16v9h-90v-9Z" fill="#454e54" />
            <path
              d="m143 472-35-121 100-116m-58 233-30-115 99-109"
              stroke="#424d54"
              strokeWidth="6"
            />
            <circle
              cx="113"
              cy="352"
              r="8"
              fill="#737d82"
              stroke="#333e43"
              strokeWidth="3"
            />
            <circle
              cx="211"
              cy="241"
              r="8"
              fill="#737d82"
              stroke="#333e43"
              strokeWidth="3"
            />
            <path
              d="m209 227 35-20q24-7 40 20l18 36-69 27-18-30q-12-21-6-33Z"
              fill="#414b50"
            />
            <path d="m233 290 69-27q-25 23-69 27Z" fill="#e8dcbb" />
            <path d="m237 288 66-24" stroke="#fff8d8" strokeWidth="3" />
          </g>

          {/* Reusable metal bottle, with a small label and a loop cap. */}
          <g className={styles.bottle}>
            <ellipse
              cx="265"
              cy="503"
              rx="37"
              ry="8"
              fill="#111a20"
              opacity=".16"
            />
            <path
              d="M247 348v-18q0-7 8-7h20q8 0 8 7v18l10 15v127q-2 12-28 12t-28-12V363l10-15Z"
              fill="url(#bottle)"
              stroke="color-mix(in srgb,var(--desk-bottle) 70%,black)"
            />
            <rect
              x="245"
              y="333"
              width="40"
              height="17"
              rx="4"
              fill="#475a58"
            />
            <path
              d="M254 333v-10q0-10 11-10t11 10v10"
              stroke="#475a58"
              strokeWidth="5"
            />
            <path
              d="M245 367v111"
              stroke="white"
              strokeOpacity=".2"
              strokeWidth="3"
            />
            <rect
              x="247"
              y="403"
              width="36"
              height="49"
              rx="3"
              fill="#e9edda"
              transform="rotate(-8 265 428)"
            />
            <path
              d="m255 430 7-17 6 10 5-10 4 17h-22Z"
              stroke="#456354"
              strokeWidth="2"
              transform="rotate(-8 265 428)"
            />
          </g>

          {/* Notebook and pen seen edge-on, plus a tiny desk dinosaur. */}
          <g className={styles.notebook}>
            <rect
              x="284"
              y="492"
              width="112"
              height="11"
              rx="2"
              fill="#e4dfce"
            />
            <path
              d="M283 492h114m-114 10h114"
              stroke="var(--accent)"
              strokeWidth="3"
            />
            <path
              d="M293 487h89"
              stroke="#303d46"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path d="M377 487h7" stroke="#bec7cb" strokeWidth="4" />
          </g>
          <ellipse
            cx="367"
            cy="503"
            rx="27"
            ry="3"
            fill="#111a20"
            opacity=".13"
          />
          <Dino x={351} y={461} scale={0.4} fill="var(--desk-plant)" />

          {/* Ribbed cactus and terracotta planter. */}
          <g className={styles.plant} transform="translate(0 -12)">
            <ellipse
              cx="1065"
              cy="514"
              rx="61"
              ry="11"
              fill="#111a20"
              opacity=".16"
            />
            <path
              d="M1047 462V345q0-24 18-24t18 24v118m-34-45h-27q-17 0-17-17v-38q0-18 12-18t12 18v28h20m32 12h26q16 0 16-17v-24q0-15-11-15t-11 15v12h-20"
              fill="var(--desk-plant)"
              stroke="color-mix(in srgb,var(--desk-plant) 75%,black)"
              strokeWidth="2"
            />
            <path
              d="M1065 338v117m-9-111v108m18-106v106m-58-96v42m96-25v18"
              stroke="white"
              strokeOpacity=".2"
              strokeWidth="2"
            />
            {Array.from({ length: 7 }, (_, i) => (
              <path
                key={i}
                d={`m1050 ${353 + i * 13}-5-3m36 ${3 + i * 0} 5-3`}
                stroke="color-mix(in srgb,var(--desk-plant) 40%,white)"
                strokeWidth="1.3"
              />
            ))}
            <path d="m1024 456 12 51q29 15 58 0l12-51h-82Z" fill="url(#pot)" />
            <ellipse cx="1065" cy="456" rx="43" ry="8" fill="#bc9276" />
            <ellipse cx="1065" cy="454" rx="36" ry="5" fill="#514337" />
            <path
              d="m1027 468 76 1m-68 24 62 1"
              stroke="#e8c6a8"
              strokeOpacity=".4"
            />
          </g>

          {/* Ceramic coffee cup on a saucer. */}
          <g className={styles.cup} transform="translate(0 -16)">
            <ellipse
              cx="957"
              cy="530"
              rx="51"
              ry="10"
              fill="#111a20"
              opacity=".13"
            />
            <ellipse cx="954" cy="519" rx="48" ry="10" fill="#d9d9cf" />
            <ellipse cx="954" cy="516" rx="47" ry="9" fill="#f1f0e5" />
            <path
              d="M975 474q33-5 26 18-5 14-25 8"
              stroke="#d7dacf"
              strokeWidth="9"
            />
            <path d="m923 473 4 32q23 20 48 0l5-32h-57Z" fill="#e8eade" />
            <ellipse cx="951" cy="473" rx="29" ry="8" fill="#f7f7ec" />
            <ellipse cx="951" cy="474" rx="24" ry="5" fill="#5c4030" />
            <path
              d="M934 487v14"
              stroke="white"
              strokeOpacity=".6"
              strokeWidth="3"
            />
          </g>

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
          <rect x="589" y="250" width="237" height="19" rx="3" fill="#24343e" />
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
