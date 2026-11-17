import type { CSSProperties } from "react"

export const STICKERS = [
  [
    "rabbit-holes",
    "RABBIT HOLES",
    "KEEP DIGGING",
    "#e3ff99",
    "Pilowlava",
    "cloud",
  ],
  [
    "internet-gems",
    "INTERNET GEMS",
    "HAND PICKED / 001",
    "#b3adff",
    "Seeker",
    "ribbon",
  ],
  [
    "stay-curious",
    "STAY CURIOUS",
    "WORLD WIDE WONDER",
    "#f77d48",
    "Thunder",
    "disc",
  ],
  [
    "make-stuff",
    "MAKE STUFF",
    "LESS TALK. MORE PLAY.",
    "#e9edeb",
    "Estrella",
    "ticket",
  ],
  ["good-eye", "GOOD EYE", "DESIGN IS EVERYWHERE", "#b7d7ff", "Kelli", "oval"],
  [
    "pixel-person",
    "PIXEL PERSON",
    "LOW RES / HIGH SPIRIT",
    "#a7e069",
    "Array",
    "pixel",
  ],
  [
    "nice-wave",
    "NICE WAVE",
    "STAY ON YOUR FREQUENCY",
    "#ff9cbc",
    "Thunder",
    "ribbon",
  ],
  [
    "spring-loaded",
    "SPRING LOADED",
    "IDEAS UNDER PRESSURE",
    "#ff914d",
    "Outward",
    "ticket",
  ],
  [
    "wild-web",
    "WILD WEB",
    "WANDER OFF THE FEED",
    "#d5ff67",
    "Pilowlava",
    "burst",
  ],
  [
    "admit-one",
    "ADMIT ONE",
    "THE INTERNET VAULT / SM",
    "#fff0ce",
    "Thunder",
    "ticket",
  ],
  ["good-energy", "GOOD ENERGY", "PASS IT ON", "#fff463", "Estrella", "disc"],
  [
    "coffee-code",
    "COFFEE & CODE",
    "FRESHLY BREWED IDEAS",
    "#d6bda4",
    "Kelli",
    "cloud",
  ],
  [
    "grow-slow",
    "GROW SLOW",
    "GOOD THINGS TAKE TIME",
    "#f59fc0",
    "Pilowlava",
    "oval",
  ],
  [
    "click-here",
    "CLICK HERE",
    "FOLLOW YOUR CURIOSITY",
    "#76d8fc",
    "Array",
    "pixel",
  ],
  [
    "off-grid",
    "OFF GRID",
    "TAKE THE SCENIC ROUTE",
    "#cbeba1",
    "Seeker",
    "ticket",
  ],
  [
    "open-source",
    "OPEN SOURCE",
    "SHARE WHAT YOU KNOW",
    "#c4a3ff",
    "Thunder",
    "ribbon",
  ],
  [
    "hello-world",
    "HELLO WORLD",
    "EST. ALWAYS EXPLORING",
    "#121914",
    "Array",
    "pixel",
  ],
  [
    "read-more",
    "READ MORE",
    "ONE MORE RABBIT HOLE",
    "#ffa66b",
    "Estrella",
    "cloud",
  ],
  [
    "save-this",
    "SAVE THIS",
    "FOR THE NEXT GOOD IDEA",
    "#b7d7ff",
    "Kelli",
    "ticket",
  ],
  [
    "tiny-planet",
    "TINY PLANET",
    "BIG LITTLE POSSIBILITIES",
    "#d0c5ff",
    "Pilowlava",
    "oval",
  ],
  [
    "lucky-find",
    "LUCKY FIND",
    "COLLECT THE UNEXPECTED",
    "#ff646e",
    "Thunder",
    "burst",
  ],
  [
    "high-voltage",
    "HIGH VOLTAGE",
    "CREATIVE CURRENT / 24V",
    "#edff84",
    "Seeker",
    "pixel",
  ],
  [
    "sm-studio",
    "SM STUDIO",
    "SAHIL MENGJI / DESIGN",
    "#e9edeb",
    "Estrella",
    "disc",
  ],
  [
    "early-bird",
    "EARLY BIRD",
    "A LITTLE AHEAD OF TIME",
    "#94e2c1",
    "Kelli",
    "oval",
  ],
  [
    "press-play",
    "PRESS PLAY",
    "MAKE ROOM FOR PLAY",
    "#a6b5ff",
    "Array",
    "pixel",
  ],
  [
    "idea-capsule",
    "IDEA CAPSULE",
    "DO NOT KEEP SEALED",
    "#ffa8ca",
    "Pilowlava",
    "ribbon",
  ],
  ["new-tab", "NEW TAB", "ANOTHER DOOR OPENS", "#ff804f", "Outward", "ticket"],
  [
    "night-drive",
    "NIGHT DRIVE",
    "TAKE IDEAS FOR A SPIN",
    "#adbbff",
    "Thunder",
    "cloud",
  ],
] as const
export type StickerId = (typeof STICKERS)[number][0]

function Artwork({ index }: { index: number }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 3,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  }
  const pictures = [
    <path
      key="rabbit"
      d="M22 64c-12-20-8-40 0-34l15 27c3-26 15-38 16-25l-1 27c26 8 26 37 4 46H29C4 99 3 73 22 64Zm16 10h1m15 0h1M39 88l4 3 4-3"
    />,
    <path
      key="gem"
      d="m9 57 19-20h32l17 20-34 45L9 57Zm0 0h68M28 37l-5 20 20 45 19-45-2-20M23 57l20-20 19 20"
    />,
    <g key="globe">
      <circle cx="43" cy="68" r="32" />
      <ellipse cx="43" cy="68" rx="14" ry="32" />
      <path d="M12 60h62M14 80h58M43 36v64" />
    </g>,
    <path
      key="tools"
      d="m12 91 47-47 12 12-47 47H12V91Zm40-40 12 12M16 44h17m-9-8v17m35 37h15m-7-8v16"
    />,
    <g key="eye">
      <path d="M4 68q39-49 78 0-39 48-78 0Z" />
      <circle cx="43" cy="68" r="18" />
      <circle cx="43" cy="68" r="6" fill="currentColor" />
      <path d="m15 43-4-8m32-2V23m28 20 5-8" />
    </g>,
    <path
      key="pixel"
      d="M17 43h10v10h10V43h10v10h10V43h10v20h10v30H67v10H17V93H7V63h10V43Zm10 20v10m30-10v10M27 88h30"
    />,
    <path
      key="wave"
      d="M4 52q10-26 20 0t20 0 20 0 20 0M4 72q10-26 20 0t20 0 20 0 20 0M4 92q10-26 20 0t20 0 20 0 20 0"
    />,
    <g key="spring">
      {[44, 57, 70, 83, 96].map((y) => (
        <ellipse key={y} cx="43" cy={y} rx="29" ry="10" />
      ))}
    </g>,
    <path
      key="star"
      d="m43 25 8 26 25-10-14 23 22 16-27 1 1 27-15-21-20 18 6-27-26-7 24-12-12-23 24 14Z"
    />,
    <path
      key="ticket"
      d="M8 43h70v13c-15 0-15 21 0 21v16H8V77c15 0 15-21 0-21V43Zm34 4v7m0 9v7m0 9v8"
    />,
    <g key="smile">
      <circle cx="43" cy="68" r="33" />
      <path d="M28 57v7m30-7v7M25 78q18 23 36 0" />
    </g>,
    <path
      key="coffee"
      d="M12 52h48v30q-24 27-48 0V52Zm48 5h8q23 12-6 23M8 103h62M25 42q-8-8 0-15m19 15q-8-8 0-15"
    />,
    <g key="flower">
      <path d="M43 72v35m0-13q-29 1-27-20 25 1 27 20m0-10q29-1 27-20-25 1-27 20" />
      <path d="M43 61c-35 8-35-29-10-23-4-25 30-25 25 0 27-5 27 30-1 24-1 24-30 24-28 0Z" />
      <circle cx="43" cy="49" r="9" />
    </g>,
    <path key="cursor" d="M14 29v64l18-17 14 26 15-9-15-24h25L14 29Z" />,
    <path
      key="map"
      d="m7 41 23-9 25 10 24-9v62l-24 10-25-10-23 9V41Zm23-9v63m25-53v63M16 68l6-9m18 19 7-17m18 12 6-9"
    />,
    <g key="key">
      <circle cx="27" cy="52" r="18" />
      <circle cx="27" cy="52" r="5" />
      <path d="m40 65 31 31 9-9m-25-6 9-9" />
    </g>,
    <path
      key="terminal"
      d="M6 37h74v62H6V37Zm0 12h74M17 65l12 10-12 10m24 0h21"
    />,
    <path
      key="book"
      d="M43 44Q26 30 7 37v59q20-7 36 7 16-14 36-7V37q-19-7-36 7Zm0 0v59M17 52l15 4m-15 9 15 4m22-13 15-4m-15 17 15-4"
    />,
    <g key="camera">
      <path d="M8 48h18l7-12h20l7 12h18v50H8V48Z" />
      <circle cx="43" cy="72" r="18" />
      <path d="M65 58h5" />
    </g>,
    <g key="planet">
      <circle cx="43" cy="67" r="26" />
      <ellipse cx="43" cy="67" rx="44" ry="10" transform="rotate(-25 43 67)" />
      <path d="m15 24 1 8m-4-4h8m50 72v10m-5-5h10" />
    </g>,
    <g key="dice">
      <rect x="14" y="37" width="59" height="59" rx="10" />
      {[
        [27, 50],
        [59, 50],
        [43, 66],
        [27, 82],
        [59, 82],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill="currentColor" />
      ))}
    </g>,
    <path key="bolt" d="m48 25-33 47h25l-6 37 38-51H47l1-33Z" />,
    <path
      key="monogram"
      d="m43 27 34 20v40l-34 20L9 87V47l34-20ZM22 80l10-27 11 17 11-17 10 27H22Z"
    />,
    <path
      key="bird"
      d="M11 75q0-31 23-31 13-23 29-7l13 5-12 9q8 39-30 45L11 107l9-23m10-24q17 0 20 18M55 42h1"
    />,
    <g key="controller">
      <path d="M21 44h44l17 42q0 17-15 12L54 83H32L19 98Q4 103 4 86l17-42Z" />
      <path d="M26 55v20m-10-10h20M59 59h1m10 11h1" />
    </g>,
    <g key="capsule">
      <path d="m22 45 22-9q29-9 35 20 3 15-13 24l-22 12Q14 107 8 78 4 58 22 45Z" />
      <path d="m35 40 22 46M19 68l7-10" />
    </g>,
    <path
      key="portal"
      d="M19 103V32h48v71H19Zm10-8V41h27v54H29Zm16-27h1M7 103h73M29 41l10 9v45"
    />,
    <path
      key="car"
      d="m10 69 13-24h39l13 24 6 3v21H5V72l5-3Zm0 0h65M33 45v24m20-24v24M17 79h8m35 0h8M16 93v9m49-9v9"
    />,
  ]
  return <g {...common}>{pictures[index]}</g>
}

const shapes: Record<string, string> = {
  cloud:
    "M22 21Q34 2 57 16 82 0 105 14 134 0 155 15 185 1 206 18 235 2 254 25 281 29 270 54 284 77 267 95 278 128 250 137 225 158 200 144 176 158 151 145 123 159 100 145 75 157 53 142 24 148 10 126 2 103 12 82 2 59 15 45Z",
  ribbon: "M12 20 268 13 253 76 272 138 11 146 26 81Z",
  disc: "M19 80C19-13 263-13 263 80S19 173 19 80Z",
  oval: "M10 80C10-8 272-8 272 80S10 168 10 80Z",
  ticket: "M14 12h252v40q-22 0-22 27t22 27v42H14v-42q22 0 22-27T14 52V12Z",
  pixel: "M28 8h225v17h18v110h-18v17H28v-17H10V25h18Z",
  burst:
    "m140 2 23 20 30-12 11 28 32-2-2 28 33 15-25 22 15 27-33 5-10 25-30-10-24 20-23-19-32 12-10-28-34 1 4-28L1 79l25-22-15-27 33-5 10-23 31 10 24-10 31 20Z",
}
export function StickerGraphic({
  id,
  className,
  style,
}: {
  id: StickerId
  className?: string
  style?: CSSProperties
}) {
  const index = STICKERS.findIndex((s) => s[0] === id)
  const [, title, caption, paper, font, shape] = STICKERS[index]
  const ink = paper === "#121914" ? "#e3ff99" : "#151817"
  return (
    <svg
      role="img"
      aria-label={`${title} — ${caption}`}
      viewBox="-5 -5 292 170"
      className={className}
      style={{ overflow: "visible", ...style }}
    >
      <path
        d={shapes[shape]}
        fill={paper}
        stroke="#fffdf4"
        strokeWidth="7"
        strokeLinejoin="round"
      />
      <g style={{ color: ink }} transform="translate(5 3) scale(.83)">
        <Artwork index={index} />
      </g>
      <text
        x="91"
        y="64"
        fill={ink}
        fontSize={font === "Seeker" ? 24 : title.length > 12 ? 22 : 29}
        fontFamily={`"${font}", sans-serif`}
        letterSpacing={font === "Outward" ? "0" : "-.5"}
        textLength={font === "Outward" ? 140 : undefined}
        lengthAdjust="spacingAndGlyphs"
      >
        {title
          .split(" ")
          .slice(0, Math.ceil(title.split(" ").length / 2))
          .join(" ")}
      </text>
      <text
        x="91"
        y="95"
        fill={ink}
        fontSize={font === "Seeker" ? 24 : title.length > 12 ? 22 : 29}
        fontFamily={`"${font}", sans-serif`}
        letterSpacing={font === "Outward" ? "0" : "-.5"}
        textLength={font === "Outward" ? 140 : undefined}
        lengthAdjust="spacingAndGlyphs"
      >
        {title
          .split(" ")
          .slice(Math.ceil(title.split(" ").length / 2))
          .join(" ")}
      </text>
      <path d="M95 108h146" stroke={ink} strokeWidth="1" opacity=".5" />
      <text
        x="95"
        y="121"
        fill={ink}
        fontSize="6.4"
        fontFamily="monospace"
        letterSpacing=".65"
      >
        {caption}
      </text>
      <text
        x="44"
        y="133"
        textAnchor="middle"
        fill={ink}
        fontSize="7"
        fontFamily="monospace"
      >
        SM / {String(index + 1).padStart(2, "0")}
      </text>
    </svg>
  )
}
