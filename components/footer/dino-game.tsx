"use client"

import {
  type Ref,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react"
import { useElementActivity } from "@/hooks/use-element-activity"
import { useThemeColorContext } from "@/components/theme-provider"
import styles from "./dino-game.module.css"
import { DINO_BODY, DINO_LEGS } from "./dino-sprite"

type Status = "idle" | "preparing" | "running" | "paused" | "over"
type Obstacle = { x: number; width: number; height: number }
type World = {
  jump: number
  velocity: number
  elapsed: number
  distance: number
  obstacles: Obstacle[]
  best: number
}
const GROUND = 142
const initial = (best = 0): World => ({
  jump: 0,
  velocity: 0,
  elapsed: 0,
  distance: 0,
  obstacles: [{ x: 640, width: 20, height: 36 }],
  best,
})

export type DinoGameHandle = { start: () => void; exit: () => void }

export function DinoGame({
  ref,
  onPrepare,
  onExit,
  showExitControl = true,
}: {
  ref?: Ref<DinoGameHandle>
  onPrepare?: () => void
  onExit?: () => void
  showExitControl?: boolean
}) {
  const startTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const dinoPath = useRef<Path2D | null>(null)
  const legPaths = useRef<Path2D[] | null>(null)
  const jumpButton = useRef<HTMLButtonElement>(null)
  const world = useRef(initial())
  const colors = useRef({ ink: "#222", wall: "#fff" })
  const [status, setStatus] = useState<Status>("idle")
  const [finalScore, setFinalScore] = useState(0)
  const { active } = useElementActivity(root)
  const { palette, isOverridden } = useThemeColorContext()

  const draw = useCallback((mode: Status) => {
    const ctx = canvas.current?.getContext("2d")
    if (!ctx) return
    const w = world.current,
      ink = colors.current.ink
    ctx.setTransform(2, 0, 0, 2, 0, 0)
    ctx.clearRect(0, 0, 600, 180)
    ctx.fillStyle = ink
    ctx.strokeStyle = ink
    ctx.font = "11px monospace"
    ctx.textAlign = "right"
    ctx.fillText(
      `HI ${String(w.best).padStart(5, "0")}  ${String(Math.floor(w.elapsed * 10)).padStart(5, "0")}`,
      588,
      17
    )
    ctx.globalAlpha = 0.4
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(0, GROUND + 2)
    ctx.lineTo(600, GROUND + 2)
    ctx.stroke()
    for (let i = 0; i < 15; i++)
      ctx.fillRect(
        (i * 47 - ((w.distance * 0.7) % 47) + 600) % 600,
        GROUND + 7 + (i % 3) * 3,
        i % 2 ? 9 : 3,
        1
      )
    for (const [x, y] of [
      [230, 53],
      [460, 72],
    ]) {
      const cloudX = (x - ((w.distance * 0.08) % 650) + 650) % 650
      ctx.beginPath()
      ctx.moveTo(cloudX, y)
      ctx.lineTo(cloudX + 17, y)
      ctx.lineTo(cloudX + 17, y - 6)
      ctx.lineTo(cloudX + 25, y - 6)
      ctx.lineTo(cloudX + 25, y - 11)
      ctx.lineTo(cloudX + 39, y - 11)
      ctx.lineTo(cloudX + 39, y - 5)
      ctx.lineTo(cloudX + 50, y - 5)
      ctx.lineTo(cloudX + 50, y)
      ctx.lineTo(cloudX + 67, y)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    for (const o of mode === "idle"
      ? [{ x: 525, width: 24, height: 36 }]
      : w.obstacles) {
      ctx.fillRect(
        o.x + o.width * 0.4,
        GROUND - o.height,
        o.width * 0.3,
        o.height
      )
      ctx.fillRect(o.x, GROUND - o.height * 0.7, o.width * 0.2, o.height * 0.42)
      ctx.fillRect(o.x, GROUND - o.height * 0.34, o.width * 0.45, 5)
      ctx.fillRect(
        o.x + o.width * 0.8,
        GROUND - o.height * 0.85,
        o.width * 0.2,
        o.height * 0.35
      )
      ctx.fillRect(
        o.x + o.width * 0.6,
        GROUND - o.height * 0.55,
        o.width * 0.4,
        5
      )
    }
    ctx.save()
    ctx.translate(54, GROUND - Math.round(w.jump) - 47)
    if (!dinoPath.current) dinoPath.current = new Path2D(DINO_BODY)
    if (!legPaths.current)
      legPaths.current = DINO_LEGS.map((path) => new Path2D(path))
    ctx.fill(dinoPath.current)
    const stride =
      mode === "running" && w.jump === 0 ? Math.floor(w.elapsed * 12) % 2 : 2
    ctx.fill(legPaths.current[stride])
    ctx.globalCompositeOperation = "destination-out"
    ctx.fillRect(27, 4, 2, 2)
    ctx.restore()
    if (
      mode === "idle" ||
      mode === "preparing" ||
      mode === "paused" ||
      mode === "over"
    ) {
      ctx.textAlign = "center"
      ctx.font = "bold 13px monospace"
      ctx.fillText(
        mode === "preparing"
          ? "SETTING THE STAGE"
          : mode === "idle"
            ? "READY WHEN YOU ARE"
            : mode === "paused"
              ? "PAUSED"
              : "GAME OVER",
        330,
        77
      )
      ctx.font = "10px monospace"
      ctx.globalAlpha = 0.65
      ctx.fillText(
        mode === "preparing"
          ? "OPENING THE LAPTOP"
          : mode === "idle"
            ? "SPACE / ↑ / TAP TO JUMP"
            : mode === "over"
              ? "ONE MORE RUN?"
              : "RESUME TO KEEP RUNNING",
        330,
        98
      )
      ctx.globalAlpha = 1
    }
  }, [])

  useEffect(() => {
    try {
      world.current.best = Number(localStorage.getItem("footer-dino-best")) || 0
    } catch {
      /* Storage is optional. */
    }
  }, [])
  useEffect(() => {
    if (!active) return
    if (root.current) {
      const css = getComputedStyle(root.current)
      colors.current = {
        ink: css.color,
        wall: css.getPropertyValue("--background"),
      }
    }
    draw(status)
  }, [palette, isOverridden, status, active, draw])

  useEffect(() => {
    if (status !== "running" || !active) return
    let frame = 0,
      previous = 0,
      stopped = false
    const tick = (time: number) => {
      if (stopped) return
      const dt = previous ? Math.min((time - previous) / 1000, 0.035) : 1 / 60
      previous = time
      const w = world.current
      w.elapsed += dt
      const speed = Math.min(420, 255 + w.elapsed * 3)
      w.distance += speed * dt
      if (w.jump > 0 || w.velocity > 0) {
        w.velocity -= 1850 * dt
        w.jump = Math.max(0, w.jump + w.velocity * dt)
        if (w.jump === 0) w.velocity = 0
      }
      w.obstacles.forEach((o) => (o.x -= speed * dt))
      if (w.obstacles[0] && w.obstacles[0].x + w.obstacles[0].width < 0)
        w.obstacles.shift()
      const last = w.obstacles[w.obstacles.length - 1]
      if (!last || last.x < 340)
        w.obstacles.push({
          x: 640 + Math.random() * 170,
          width: 16 + Math.floor(Math.random() * 3) * 6,
          height: 26 + Math.random() * 20,
        })
      const hit = w.obstacles.some(
        (o) => o.x + o.width - 3 > 60 && o.x + 3 < 94 && w.jump < o.height - 5
      )
      if (hit) {
        const score = Math.floor(w.elapsed * 10)
        w.best = Math.max(w.best, score)
        try {
          localStorage.setItem("footer-dino-best", String(w.best))
        } catch {
          /* Play without persistence. */
        }
        setFinalScore(score)
        setStatus("over")
        draw("over")
        return
      }
      draw("running")
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      stopped = true
      cancelAnimationFrame(frame)
    }
  }, [status, active, draw])

  useEffect(
    () => () => {
      if (startTimer.current) clearTimeout(startTimer.current)
    },
    []
  )
  const start = (withJump = false) => {
    if (status === "preparing") return
    const begin = () => {
      startTimer.current = null
      world.current = initial(world.current.best)
      if (withJump) world.current.velocity = 650
      setFinalScore(0)
      setStatus("running")
      jumpButton.current?.focus({ preventScroll: true })
    }
    if (status === "idle") {
      onPrepare?.()
      setStatus("preparing")
      const delay = matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 0
        : 1500
      startTimer.current = setTimeout(begin, delay)
    } else begin()
  }
  useImperativeHandle(ref, () => ({ start: () => start(), exit: () => exit() }))

  const exit = () => {
    if (startTimer.current) clearTimeout(startTimer.current)
    startTimer.current = null
    world.current = initial(world.current.best)
    setStatus("idle")
    onExit?.()
  }
  const jump = () => {
    if (status === "preparing") return
    if (status === "paused") {
      setStatus("running")
      return
    }
    if (status === "idle" || status === "over") {
      start(true)
      return
    }
    if (world.current.jump === 0) world.current.velocity = 650
  }
  return (
    <section
      ref={root}
      className={styles.game}
      aria-label="Playable dinosaur runner"
    >
      <button
        ref={jumpButton}
        type="button"
        className={styles.playfield}
        onClick={jump}
        aria-label="Dinosaur game: press Space, Arrow Up, or tap to jump"
        onKeyDown={(event) => {
          if (event.key === "ArrowUp") {
            event.preventDefault()
            jump()
          }
        }}
      >
        <canvas ref={canvas} width="1200" height="360" aria-hidden />
      </button>
      <div className={styles.controls}>
        <span className={styles.label}>DINO / AFTER HOURS</span>
        <button
          type="button"
          disabled={status === "preparing"}
          onClick={() => {
            if (status === "idle" || status === "over") start()
            else {
              setStatus(status === "running" ? "paused" : "running")
              if (status === "paused")
                jumpButton.current?.focus({ preventScroll: true })
            }
          }}
        >
          {status === "preparing"
            ? "Getting ready…"
            : status === "idle"
              ? "Play"
              : status === "over"
                ? "Play again"
                : status === "running"
                  ? "Pause"
                  : "Resume"}
        </button>
        {(status === "running" || status === "paused") && (
          <button type="button" onClick={() => start()}>
            Restart
          </button>
        )}
        {showExitControl && status !== "idle" && (
          <button type="button" onClick={exit}>
            Back to table
          </button>
        )}
        <span className={styles.hint}>Space / ↑ / tap</span>
      </div>
      <span role="status" className="sr-only">
        {status === "preparing"
          ? "Opening the laptop. The game will start on its screen in a moment."
          : status === "over"
            ? `Game over. Score ${finalScore}. Play again to restart.`
            : status === "paused"
              ? "Game paused."
              : status === "running"
                ? "Game running. Jump over the cacti."
                : "Press Play to start the dinosaur game."}
      </span>
    </section>
  )
}
