import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowUpRight,
  BookOpen,
  Globe2,
  Map as MapIcon,
  Wrench,
  type LucideIcon,
} from "lucide-react"

import {
  PageHeading,
  PageHeadingDescription,
  PageHeadingTagline,
  PageHeadingTitle,
} from "@/components/page-heading"
import { SiteShell } from "@/components/site-shell"
import {
  VAULT_ENTRY_COUNT,
  VAULT_SECTIONS,
  type VaultEntry,
  type VaultSectionId,
} from "@/lib/vault"

const title = "Vault"
const description =
  "Readlists, cool websites, roadmaps & tools. The good stuff, saved for later."

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/vault",
  },
}

const SECTION_ICONS: Record<VaultSectionId, LucideIcon> = {
  readlists: BookOpen,
  websites: Globe2,
  roadmaps: MapIcon,
  tools: Wrench,
}

function domainOf(href: string) {
  if (!href.startsWith("http")) return href
  return new URL(href).hostname.replace(/^www\./, "")
}

function VaultCard({ entry }: { entry: VaultEntry }) {
  const external = entry.href.startsWith("http")
  const className =
    "group flex h-full flex-col gap-3 border border-line bg-background p-5 transition-colors hover:bg-muted/40"

  const body = (
    <>
      <div className="flex items-start justify-between gap-4">
        <h3 className="font-heading text-lg leading-tight font-semibold tracking-tight">
          {entry.title}
        </h3>
        <ArrowUpRight
          aria-hidden
          className="mt-0.5 size-4 shrink-0 opacity-40 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
        />
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {entry.description}
      </p>
      <span className="mt-auto pt-2 font-mono text-[10px] tracking-wide text-muted-foreground/60">
        {domainOf(entry.href)}
      </span>
    </>
  )

  if (external) {
    return (
      <a
        href={entry.href}
        target="_blank"
        rel="noreferrer"
        className={className}
      >
        {body}
      </a>
    )
  }

  return (
    <Link href={entry.href} className={className}>
      {body}
    </Link>
  )
}

export default function VaultPage() {
  return (
    <SiteShell showHatchStrips={false}>
      <div
        style={
          {
            "--line":
              "color-mix(in srgb, var(--grid-ink, #767165) 16%, transparent)",
            "--border":
              "color-mix(in srgb, var(--grid-ink, #767165) 16%, transparent)",
          } as React.CSSProperties
        }
      >
        <div className="mx-auto min-h-svh w-full max-w-7xl">
          <PageHeading>
            <PageHeadingTagline>Vault</PageHeadingTagline>
            <PageHeadingTitle>{title}</PageHeadingTitle>
            <PageHeadingDescription>{description}</PageHeadingDescription>
          </PageHeading>

          <div className="flex h-4" />
          <div className="screen-line-bottom flex h-px" />

          <div className="no-scrollbar max-w-full overflow-x-auto scroll-fade-effect-x p-4 whitespace-nowrap">
            <nav aria-label="Vault shelves" className="flex items-center gap-4">
              <span className="font-mono text-xs text-muted-foreground">
                {VAULT_ENTRY_COUNT} links / {VAULT_SECTIONS.length} shelves
              </span>
              {VAULT_SECTIONS.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="inline-flex min-h-11 items-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground md:min-h-0"
                >
                  {section.title}
                </a>
              ))}
            </nav>
          </div>

          <div className="screen-line-top screen-line-bottom">
            <div className="h-8 before:absolute before:left-[-100vw] before:-z-1 before:h-full before:w-[200vw] before:bg-[repeating-linear-gradient(315deg,var(--pattern-foreground)_0,var(--pattern-foreground)_1px,transparent_0,transparent_50%)] before:bg-size-[10px_10px] before:[--pattern-foreground:var(--color-line)]/56" />
          </div>

          <div className="space-y-16 p-4 pb-16">
            {VAULT_SECTIONS.map((section) => {
              const Icon = SECTION_ICONS[section.id]
              return (
                <section
                  key={section.id}
                  id={section.id}
                  className="scroll-mt-24"
                >
                  <header className="flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <span className="font-mono text-[10px] tracking-[.2em] text-muted-foreground uppercase">
                        Shelf {section.label}
                      </span>
                      <h2 className="mt-1 flex items-center gap-2 font-heading text-2xl font-semibold tracking-tight">
                        <Icon aria-hidden className="size-5 opacity-60" />
                        {section.title}
                      </h2>
                    </div>
                    <p className="max-w-sm text-sm text-muted-foreground">
                      {section.description}
                    </p>
                  </header>

                  <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-2">
                    {section.entries.map((entry) => (
                      <VaultCard key={entry.href} entry={entry} />
                    ))}
                  </div>
                </section>
              )
            })}

            <div className="border border-line p-5">
              <p className="font-mono text-[10px] tracking-[.2em] text-muted-foreground uppercase">
                Elsewhere
              </p>
              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                <Link
                  href="/stickers"
                  className="inline-flex min-h-11 items-center underline decoration-current/30 underline-offset-4 transition-colors hover:decoration-current md:min-h-0"
                >
                  Sticker drawer ↗
                </Link>
                <Link
                  href="/showcase"
                  className="inline-flex min-h-11 items-center underline decoration-current/30 underline-offset-4 transition-colors hover:decoration-current md:min-h-0"
                >
                  Showcase ↗
                </Link>
                <Link
                  href="/blogs"
                  className="inline-flex min-h-11 items-center underline decoration-current/30 underline-offset-4 transition-colors hover:decoration-current md:min-h-0"
                >
                  All writing ↗
                </Link>
                <Link
                  href="/design-system"
                  className="inline-flex min-h-11 items-center underline decoration-current/30 underline-offset-4 transition-colors hover:decoration-current md:min-h-0"
                >
                  Design system ↗
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-4 p-2">
            <div className="relative border border-line p-4">
              <p className="font-mono text-sm text-muted-foreground">
                More saved links on the way…
              </p>

              <div className="*:absolute *:flex *:size-2 *:border *:bg-background dark:*:border-line">
                <div className="top-[-4.5px] left-[-4.5px]" />
                <div className="bottom-[-4.5px] left-[-4.5px]" />
                <div className="top-[-4.5px] right-[-4.5px]" />
                <div className="right-[-4.5px] bottom-[-4.5px]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </SiteShell>
  )
}
