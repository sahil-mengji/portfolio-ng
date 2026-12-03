"use client"

import { useId, useState } from "react"
import { HomeBox } from "@/components/bento/HomeBox"
import styles from "./playful-cells.module.css"

export function BentoNftBox() {
  const [phase, setPhase] = useState(35)
  const id = useId().replace(/:/g, "")
  return (
    <HomeBox
      boxKey="nft"
      outerClassName="bento-nft h-full w-full"
      className={styles.orbit}
    >
      <header className={styles.heading}>
        <h3>ORBIT STUDY</h3>
        <span>№ 002</span>
      </header>
      <svg
        className={styles.sculpture}
        viewBox="0 0 240 150"
        role="img"
        aria-label="Interactive wire sculpture"
      >
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="currentColor" stopOpacity=".9" />
            <stop offset=".5" stopColor="currentColor" stopOpacity=".35" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".85" />
          </linearGradient>
        </defs>
        <ellipse
          cx="120"
          cy="135"
          rx="52"
          ry="5"
          fill="currentColor"
          opacity=".08"
        />
        <g
          transform={`translate(120 72) rotate(${phase * 0.65 - 35})`}
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth="1.1"
        >
          {Array.from({ length: 22 }, (_, i) => (
            <ellipse
              key={i}
              rx={28 + phase * 0.12}
              ry="59"
              transform={`rotate(${(i * 180) / 22})`}
            />
          ))}
        </g>
      </svg>
      <label className={styles.orbitControl}>
        <span>TWIST</span>
        <input
          aria-label="Twist the orbit sculpture"
          type="range"
          min="0"
          max="100"
          value={phase}
          onChange={(event) => setPhase(Number(event.target.value))}
        />
        <output>{String(phase).padStart(2, "0")}°</output>
      </label>
    </HomeBox>
  )
}
export default BentoNftBox
