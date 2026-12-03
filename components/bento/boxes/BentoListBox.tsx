"use client"

import { useEffect, useRef, useState } from "react"
import { Minus, Pause, Play, Plus, RotateCcw } from "lucide-react"
import { HomeBox } from "@/components/bento/HomeBox"
import { useElementActivity } from "@/hooks/use-element-activity"
import styles from "./playful-cells.module.css"

const TRACKS = ["KICK", "HAT", "SNARE", "BASS"]
const INITIAL = [
  [true, false, false, false, true, false, false, false],
  [false, true, false, true, false, true, false, true],
  [false, false, true, false, false, false, true, false],
  [true, false, false, true, false, false, true, false],
]

export function BentoListBox() {
  const ref = useRef<HTMLDivElement>(null)
  const { active } = useElementActivity(ref)
  const [pattern, setPattern] = useState(INITIAL)
  const notes = useRef(pattern)
  notes.current = pattern
  const audio = useRef<AudioContext | null>(null)
  const cursor = useRef(-1)
  const [step, setStep] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [tempo, setTempo] = useState(110)
  const [error, setError] = useState("")

  useEffect(
    () => () => {
      void audio.current?.close()
    },
    []
  )
  useEffect(() => {
    if (!playing || !active) {
      setStep(-1)
      cursor.current = -1
      return
    }
    function tick() {
      const ctx = audio.current
      if (!ctx || ctx.state !== "running") return
      const next = (cursor.current + 1) % 8
      cursor.current = next
      setStep(next)
      notes.current.forEach((row, track) => {
        if (!row[next]) return
        const voice = ctx!.createOscillator()
        const gain = ctx!.createGain()
        const now = ctx!.currentTime
        const duration = track === 1 ? 0.055 : 0.18
        voice.type = track === 1 ? "square" : track === 2 ? "triangle" : "sine"
        const frequency = [
          135,
          1800,
          330,
          [110, 110, 146.83, 130.81, 110, 164.81, 146.83, 98][next],
        ][track]
        voice.frequency.setValueAtTime(frequency, now)
        if (track === 0)
          voice.frequency.exponentialRampToValueAtTime(45, now + duration)
        gain.gain.setValueAtTime(0.001, now)
        gain.gain.exponentialRampToValueAtTime(
          track === 1 ? 0.025 : 0.11,
          now + 0.006
        )
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration)
        voice.connect(gain).connect(ctx!.destination)
        voice.start(now)
        voice.stop(now + duration + 0.02)
        voice.onended = () => {
          voice.disconnect()
          gain.disconnect()
        }
      })
    }
    tick()
    const timer = window.setInterval(tick, 30000 / tempo)
    return () => window.clearInterval(timer)
  }, [playing, active, tempo])

  async function togglePlayback() {
    if (playing) {
      setPlaying(false)
      return
    }
    try {
      audio.current ??= new AudioContext()
      await audio.current.resume()
      setError("")
      setPlaying(true)
    } catch {
      setError("Audio is unavailable in this browser.")
    }
  }

  return (
    <HomeBox
      boxKey="list"
      outerClassName="bento-list h-full w-full"
      className={styles.sequencer}
    >
      <div ref={ref} className={styles.instrument}>
        <header className={styles.heading}>
          <span>SM / AUDIO LAB</span>
          <span className={styles.powerLed} data-on={playing && active} />
        </header>
        <div className={styles.instrumentTitle}>
          <h3>
            Pocket
            <br />
            rhythm.
          </h3>
          <span>
            04 VOICES
            <br />
            08 STEPS
          </span>
        </div>
        <div className={styles.speaker} aria-hidden />
        <div className={styles.stepLights} aria-hidden>
          {INITIAL[0].map((_, i) => (
            <span key={i} data-on={step === i} />
          ))}
        </div>
        <div className={styles.tracks}>
          {pattern.map((row, track) => (
            <div key={TRACKS[track]} className={styles.track}>
              <span>{TRACKS[track]}</span>
              <div className={styles.pads}>
                {row.map((on, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`${TRACKS[track]} step ${i + 1}`}
                    aria-pressed={on}
                    data-on={on}
                    data-current={step === i}
                    onClick={() =>
                      setPattern((old) =>
                        old.map((line, j) =>
                          j === track
                            ? line.map((value, k) => (k === i ? !value : value))
                            : line
                        )
                      )
                    }
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className={styles.tempo}>
          <button
            type="button"
            aria-label="Slower tempo"
            disabled={tempo <= 70}
            onClick={() => setTempo((n) => Math.max(70, n - 5))}
          >
            <Minus size={14} />
          </button>
          <span>
            <strong>{tempo}</strong> BPM
          </span>
          <button
            type="button"
            aria-label="Faster tempo"
            disabled={tempo >= 160}
            onClick={() => setTempo((n) => Math.min(160, n + 5))}
          >
            <Plus size={14} />
          </button>
        </div>
        <footer className={styles.transport}>
          <button
            type="button"
            className={styles.play}
            onClick={togglePlayback}
            aria-label={playing ? "Pause sequencer" : "Play sequencer"}
          >
            {playing ? <Pause size={18} /> : <Play size={18} />}
            <span>{playing ? "PAUSE" : "PLAY"}</span>
          </button>
          <button
            type="button"
            aria-label="Reset rhythm"
            onClick={() => setPattern(INITIAL)}
          >
            <RotateCcw size={16} />
          </button>
        </footer>
        <p className={styles.hint} role="status">
          {error || "Tap the pads. Make a little noise."}
        </p>
      </div>
    </HomeBox>
  )
}
export default BentoListBox
