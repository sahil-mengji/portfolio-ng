export type ContributionDay = {
  date: string
  contributionCount: number
  contributionLevel: string
}
export type GithubRepo = {
  fullName: string
  name: string
  href: string
  count?: number
  ownerAvatar?: string
}
export type ContributionCalendar = {
  weeks: { contributionDays: ContributionDay[] }[]
  totalContributions: number
  totals?: {
    commits: number
    issues: number
    pullRequests: number
    reviews: number
  }
  repos?: GithubRepo[]
  source?: "graphql" | "public"
}

const LEVELS = [
  "NONE",
  "FIRST_QUARTILE",
  "SECOND_QUARTILE",
  "THIRD_QUARTILE",
  "FOURTH_QUARTILE",
]
const attr = (tag: string, name: string) =>
  new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1]

/** GitHub's public calendar is available even when an API token expires. */
export function parsePublicContributions(html: string): ContributionCalendar {
  const counts = new Map<string, number>()
  for (const match of html.matchAll(
    /<tool-tip\b([^>]*)>([\s\S]*?)<\/tool-tip>/g
  )) {
    const id = attr(match[1], "for")
    const count = /^\s*([\d,]+) contributions?\b/.exec(match[2])
    if (id) counts.set(id, count ? Number(count[1].replaceAll(",", "")) : 0)
  }
  const days: ContributionDay[] = []
  for (const match of html.matchAll(
    /<td\b[^>]*data-date="\d{4}-\d{2}-\d{2}"[^>]*>/g
  )) {
    const date = attr(match[0], "data-date")!
    const id = attr(match[0], "id")
    const level = Number(attr(match[0], "data-level"))
    if (
      !id ||
      !counts.has(id) ||
      !Number.isInteger(level) ||
      level < 0 ||
      level > 4
    )
      continue
    days.push({
      date,
      contributionCount: counts.get(id)!,
      contributionLevel: LEVELS[level],
    })
  }
  if (days.length < 300)
    throw new Error("Public contribution calendar unavailable")
  days.sort((a, b) => a.date.localeCompare(b.date))
  const weeks: ContributionCalendar["weeks"] = []
  for (const day of days) {
    if (!weeks.length || new Date(`${day.date}T00:00:00Z`).getUTCDay() === 0)
      weeks.push({ contributionDays: [] })
    weeks[weeks.length - 1].contributionDays.push(day)
  }
  const repos = new Map<string, GithubRepo>()
  for (const match of html.matchAll(
    /<a\b[^>]*data-hovercard-type="repository"[^>]*>/g
  )) {
    const href = attr(match[0], "href")
    const name = href && /^\/([\w.-]+\/([\w.-]+))$/.exec(href)
    if (name)
      repos.set(name[1], {
        fullName: name[1],
        name: name[2],
        href: `https://github.com/${name[1]}`,
      })
  }
  return {
    weeks,
    totalContributions: days.reduce(
      (sum, day) => sum + day.contributionCount,
      0
    ),
    repos: [...repos.values()].slice(0, 3),
    source: "public",
  }
}
