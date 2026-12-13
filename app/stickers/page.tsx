import type { Metadata } from "next"
import Link from "next/link"
import { SiteShell } from "@/components/site-shell"
import { STICKERS, StickerGraphic } from "@/components/stickers/sticker-graphic"

export const metadata: Metadata = {
  title: "Sticker drawer",
  description:
    "Custom SVG sticker studies: graphic wordmarks, abstract signals, pixel objects, and the personal vault.",
}
const SHEETS = [
  [
    "graphic",
    "01",
    "Graphic collection",
    "Layered lettering, music seals, studio marks, and cut-out characters.",
    "#e8ede7",
  ],
  [
    "signals",
    "02",
    "Strange little signals",
    "Coils, pixels, fluorescent strips, a grin, and a little visual noise.",
    "#bcbdbb",
  ],
  [
    "pixel",
    "03",
    "Black Bus / pixel objects",
    "Hard edges, chunky silhouettes, and small objects built on a grid.",
    "#efeee5",
  ],
  [
    "vault",
    "04",
    "From my vault",
    "Personal variations for the folder. Same visual language, a different story.",
    "#eceaf5",
  ],
] as const
function StickerTile({
  entry,
  index,
  small = false,
}: {
  entry: (typeof STICKERS)[number]
  index: number
  small?: boolean
}) {
  const [id, name, , color] = entry
  return (
    <figure className="group/sticker min-w-0 px-3 py-2">
      <div
        className={`grid place-items-center px-2 ${small ? "aspect-[2]" : "aspect-[1.4]"}`}
      >
        <StickerGraphic
          id={id}
          className={`max-h-full w-full object-contain transition-transform duration-300 group-hover/sticker:scale-105 motion-reduce:transition-none ${small ? "max-w-[150px]" : "max-w-[300px]"}`}
          style={{
            transform: `rotate(${[-3, 2, -1, 3][index % 4]}deg)`,
            filter:
              "drop-shadow(0 2px 0 #0002) drop-shadow(0 5px 3px #0000000a)",
          }}
        />
      </div>
      <figcaption className="mt-2 flex items-center gap-2 font-mono text-[10px] leading-tight">
        <span className="opacity-40">{String(index + 1).padStart(2, "0")}</span>
        <span className="opacity-65">{name}</span>
        <span
          aria-hidden
          className="ml-auto size-1.5 shrink-0 rounded-full"
          style={{ background: color }}
        />
      </figcaption>
    </figure>
  )
}
export default function StickersPage() {
  return (
    <SiteShell showHatch={false}>
      <main className="mx-auto max-w-7xl py-10 md:py-16">
        <header className="mb-14 max-w-3xl">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center text-sm underline underline-offset-4 md:min-h-0"
          >
            ← Back to the portfolio
          </Link>
          <p className="mt-12 font-mono text-xs tracking-[.2em] uppercase">
            {STICKERS.length} SVG compositions / 4 sheets
          </p>
          <h1
            className="mt-4 text-6xl leading-none md:text-8xl"
            style={{ fontFamily: '"Estrella", serif' }}
          >
            Sticker drawer.
          </h1>
          <p className="mt-5 max-w-xl text-base opacity-70">
            Vector studies of the reference sheets, plus a few from my own
            vault. Individually drawn silhouettes and outlined lettering, all
            the way down.
          </p>
          <nav
            aria-label="Sticker sheets"
            className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm"
          >
            {SHEETS.map(([id, number, title]) => (
              <a
                key={id}
                href={`#${id}`}
                className="inline-flex min-h-11 items-center underline underline-offset-4 md:min-h-0"
              >
                {number} / {title}
              </a>
            ))}
          </nav>
        </header>
        <div className="space-y-20">
          {SHEETS.map(([section, number, title, description, paper]) => {
            const entries = STICKERS.filter((s) => s[2] === section)
            return (
              <section key={section} id={section} className="scroll-mt-8">
                <header className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                  <div>
                    <span className="font-mono text-xs opacity-50">
                      SHEET {number}
                    </span>
                    <h2 className="mt-1 text-2xl font-semibold">{title}</h2>
                  </div>
                  <p className="max-w-sm text-sm opacity-65">{description}</p>
                </header>
                <div
                  className="rounded-[28px] px-4 py-7 md:px-8 md:py-10"
                  style={{ background: paper, color: "#171a17" }}
                >
                  {section === "graphic" && (
                    <div className="mb-8 grid grid-cols-2 gap-x-5 gap-y-4 md:grid-cols-4">
                      {entries.slice(9).map((entry, index) => (
                        <StickerTile
                          key={entry[0]}
                          entry={entry}
                          index={index + 9}
                          small
                        />
                      ))}
                    </div>
                  )}
                  {section === "pixel" && (
                    <div className="mx-auto mb-8 max-w-[210px]">
                      <StickerTile entry={entries[0]} index={0} small />
                    </div>
                  )}
                  <div
                    className={`grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 ${section === "signals" || section === "vault" ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}
                  >
                    {(section === "graphic"
                      ? entries.slice(0, 9)
                      : section === "pixel"
                        ? entries.slice(1)
                        : entries
                    ).map((entry, index) => (
                      <StickerTile
                        key={entry[0]}
                        entry={entry}
                        index={index + (section === "pixel" ? 1 : 0)}
                      />
                    ))}
                  </div>
                </div>
              </section>
            )
          })}
        </div>
        <p className="mt-12 max-w-2xl text-xs leading-relaxed opacity-60">
          Reference recreations and personal variations. Display letterforms are
          paths; compositions stay fixed as they scale.
        </p>
      </main>
    </SiteShell>
  )
}
