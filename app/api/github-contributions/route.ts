import { NextResponse } from "next/server"
import {
  parsePublicContributions,
  type ContributionCalendar,
} from "@/lib/github-contributions"

const CACHE_TTL = 3600
const headers = {
  "Cache-Control": `public, max-age=${CACHE_TTL}, stale-while-revalidate=${CACHE_TTL * 24}`,
}
const QUERY = `query Contributions($login: String!) {
  user(login: $login) { contributionsCollection {
    contributionCalendar { totalContributions weeks { contributionDays { contributionCount contributionLevel date } } }
    totalCommitContributions totalIssueContributions totalPullRequestContributions totalPullRequestReviewContributions
  } }
}`

export async function GET(request: Request) {
  const username = new URL(request.url).searchParams.get("username")
  if (!username || !/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(username))
    return NextResponse.json(
      { error: "A valid GitHub username is required" },
      { status: 400 }
    )
  const token = process.env.GITHUB_TOKEN
  if (token) {
    try {
      const response = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: {
          Authorization: `bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query: QUERY, variables: { login: username } }),
        signal: AbortSignal.timeout(7000),
        next: {
          revalidate: CACHE_TTL,
          tags: [`github-contributions-${username}`],
        },
      })
      if (response.ok) {
        const json = await response.json()
        const collection = json.data?.user?.contributionsCollection
        if (!json.errors?.length && collection?.contributionCalendar) {
          const data: ContributionCalendar = {
            ...collection.contributionCalendar,
            source: "graphql",
            totals: {
              commits: collection.totalCommitContributions,
              issues: collection.totalIssueContributions,
              pullRequests: collection.totalPullRequestContributions,
              reviews: collection.totalPullRequestReviewContributions,
            },
          }
          return NextResponse.json(data, { headers })
        }
      }
    } catch {
      /* Continue with the public calendar when GitHub auth is unavailable. */
    }
  }
  try {
    const response = await fetch(
      `https://github.com/users/${username}/contributions`,
      {
        headers: { Accept: "text/html" },
        signal: AbortSignal.timeout(10000),
        next: {
          revalidate: CACHE_TTL,
          tags: [`github-contributions-${username}`],
        },
      }
    )
    if (!response.ok) throw new Error("Public calendar unavailable")
    return NextResponse.json(parsePublicContributions(await response.text()), {
      headers,
    })
  } catch {
    return NextResponse.json(
      { error: "GitHub activity is temporarily unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    )
  }
}
