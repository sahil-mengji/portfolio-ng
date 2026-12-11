export type VaultSectionId = "readlists" | "websites" | "roadmaps" | "tools"

export type VaultEntry = {
  title: string
  href: string
  description: string
}

export type VaultSection = {
  id: VaultSectionId
  label: string
  title: string
  description: string
  entries: VaultEntry[]
}

export const VAULT_SECTIONS: VaultSection[] = [
  {
    id: "readlists",
    label: "01",
    title: "Readlists",
    description:
      "Notes, experiments, and component breakdowns worth a second pass.",
    entries: [
      {
        title: "Theme Switcher",
        href: "/blogs/theme-switcher",
        description:
          "System, light, and dark toggling without the flash on load.",
      },
      {
        title: "Scroll Fade Effect",
        href: "/blogs/scroll-fade-effect",
        description:
          "Soft fades at the edges of vertical and horizontal scrollers.",
      },
      {
        title: "Middle Truncation",
        href: "/blogs/middle-truncation",
        description:
          "Shorten long strings without losing either end of the line.",
      },
      {
        title: "Text Flip",
        href: "/blogs/text-flip",
        description:
          "Cycle labels with a smooth vertical flip instead of a hard cut.",
      },
    ],
  },
  {
    id: "websites",
    label: "02",
    title: "Cool websites",
    description:
      "Places that consistently make the craft look easier than it is.",
    entries: [
      {
        title: "Chanh Dai",
        href: "https://chanhdai.com",
        description: "A portfolio and component library worth reading closely.",
      },
      {
        title: "Animations.dev",
        href: "https://animations.dev",
        description: "Motion references and courses from Emil Kowalski.",
      },
      {
        title: "c15t",
        href: "https://c15t.com",
        description: "Consent management that does not fight the interface.",
      },
      {
        title: "shadcn/ui",
        href: "https://ui.shadcn.com",
        description:
          "Components you can read, copy, and keep in your own repo.",
      },
    ],
  },
  {
    id: "roadmaps",
    label: "03",
    title: "Roadmaps",
    description: "Paths through the stack when the next step is not obvious.",
    entries: [
      {
        title: "roadmap.sh",
        href: "https://roadmap.sh",
        description: "Community-built paths for every developer track.",
      },
      {
        title: "web.dev Learn",
        href: "https://web.dev/learn",
        description: "Structured routes through the modern web platform.",
      },
      {
        title: "MDN Web Docs",
        href: "https://developer.mozilla.org",
        description: "The reference that keeps on giving, from HTML to APIs.",
      },
    ],
  },
  {
    id: "tools",
    label: "04",
    title: "Tools",
    description: "The small stack that keeps the daily loop moving.",
    entries: [
      {
        title: "GitHub",
        href: "https://github.com/sahil-mengji",
        description: "Code, experiments, and open-source work in one place.",
      },
      {
        title: "Cursor",
        href: "https://cursor.com",
        description: "The editor that stays out of the way until it is needed.",
      },
      {
        title: "iTerm2",
        href: "https://iterm2.com",
        description: "A terminal worth living in for the long sessions.",
      },
      {
        title: "Liquid Glass",
        href: "https://github.com/bilalgursen/liquid-glass",
        description:
          "The WebGL2 glass components behind the effect on this site.",
      },
    ],
  },
]

export const VAULT_ENTRY_COUNT = VAULT_SECTIONS.reduce(
  (total, section) => total + section.entries.length,
  0
)
