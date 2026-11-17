"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import {
  GitHubActivity,
  gapFor,
  type Contribution,
  type ContributionLevel,
} from "@/components/github-activity"
import type { ContributionCalendar } from "@/lib/github-contributions"

const LEVELS: Record<string, ContributionLevel> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
}

export default function GitHubCalendar({ username }: { username: string }) {
  const [data, setData] = useState<ContributionCalendar | null>(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [cellSize, setCellSize] = useState(13)
  const boxRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const controller = new AbortController()
    fetch(
      `/api/github-contributions?username=${encodeURIComponent(username)}`,
      { signal: controller.signal }
    )
      .then((response) => {
        if (!response.ok) throw new Error("GitHub unavailable")
        return response.json()
      })
      .then((calendar: ContributionCalendar) => {
        if (!calendar.weeks?.length) throw new Error("Invalid calendar")
        setData(calendar)
        setError(false)
      })
      .catch((reason) => {
        if (reason.name !== "AbortError") setError(true)
      })
    return () => controller.abort()
  }, [username, attempt])
  useEffect(() => {
    const box = boxRef.current
    if (!box) return
    const fit = () => {
      const budget = Math.max(0, box.clientHeight - 122)
      let size = 5
      for (let c = 24; c >= 5; c--)
        if (7 * c + 6 * gapFor(c) <= budget) {
          size = c
          break
        }
      setCellSize((previous) => (previous === size ? previous : size))
    }
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    return () => observer.disconnect()
  }, [])
  const contributions = useMemo<Contribution[]>(
    () =>
      data?.weeks.flatMap((week) =>
        week.contributionDays.map((day) => ({
          date: day.date,
          count: day.contributionCount,
          level: LEVELS[day.contributionLevel] ?? 0,
        }))
      ) ?? [],
    [data]
  )
  return (
    <div ref={boxRef} className="h-full w-full">
      {data ? (
        <GitHubActivity
          username={username}
          contributions={contributions}
          repos={data.repos ?? []}
          stats={data.totals}
          periodLabel="in the last year"
          months={12}
          showMonths
          cellSize={cellSize}
        />
      ) : error ? (
        <div
          role="status"
          className="flex h-full flex-col items-center justify-center gap-3 p-5 text-center text-sm text-card-foreground"
        >
          <p>GitHub activity is temporarily unavailable.</p>
          <div className="flex gap-4">
            <button
              type="button"
              className="underline underline-offset-4"
              onClick={() => {
                setError(false)
                setAttempt((value) => value + 1)
              }}
            >
              Try again
            </button>
            <a
              href={`https://github.com/${username}`}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4"
            >
              View GitHub ↗
            </a>
          </div>
        </div>
      ) : (
        <div
          aria-label="Loading GitHub activity"
          aria-busy="true"
          className="flex h-full animate-pulse flex-col justify-center gap-4 p-5 motion-reduce:animate-none"
        >
          <div className="h-3 w-32 rounded bg-card-foreground/10" />
          <div className="h-20 rounded-lg bg-card-foreground/5" />
          <div className="h-8 rounded-full bg-card-foreground/10" />
        </div>
      )}
    </div>
  )
}
