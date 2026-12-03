import { useId } from "react"
import styles from "./showcase.module.css"

/** Two layers let the device sit inside the grip, rather than on top of it. */
export function ShowcaseHand({
  foreground = false,
  variant = "phone",
}: {
  foreground?: boolean
  variant?: "phone" | "laptop" | "print"
}) {
  const id = useId()
  return (
    <svg
      className={`${styles.hand} ${foreground ? styles.handFront : styles.handBack}`}
      data-hand={variant}
      viewBox="0 0 360 500"
      fill="none"
      aria-hidden
    >
      <defs>
        <linearGradient
          id={`${id}-skin`}
          x1="60"
          y1="130"
          x2="290"
          y2="390"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#e5b294" />
          <stop offset=".45" stopColor="#c9896b" />
          <stop offset="1" stopColor="#a96851" />
        </linearGradient>
        <linearGradient
          id={`${id}-thumb`}
          x1="75"
          y1="220"
          x2="150"
          y2="300"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#e9b99b" />
          <stop offset=".65" stopColor="#ce9477" />
          <stop offset="1" stopColor="#aa6b54" />
        </linearGradient>
      </defs>
      {!foreground ? (
        <>
          <path
            d="M169 501 157 414c-39-23-80-57-85-102l10-137c1-18 26-25 33-4l-1 69 29-27 8-119c2-23 28-24 31-1l7 114 12-65c4-21 29-24 33-1l1 89 14-32c9-18 29-13 30 7l-9 99c-4 42-23 73-24 112l18 85Z"
            fill={`url(#${id}-skin)`}
            stroke="#a66d55"
            strokeWidth="1.5"
          />
          <path
            d="m159 405 70 5M185 210l-3 65m51-45-7 62m-79-49-11 43m38 69c17-22 35-30 53-33"
            stroke="#9f654f"
            strokeOpacity=".34"
            strokeWidth="2"
          />
          <path
            d="M159 105c0-9 17-10 18-1l1 24c-5 3-11 3-16 0Z"
            fill="#edc5b0"
            fillOpacity=".7"
          />
          <path d="m165 430 71-4 28 75h-95Z" fill="var(--sleeve, #424c40)" />
          <path d="m165 430 71-4" stroke="#66725c" strokeWidth="5" />
        </>
      ) : (
        <>
          <path
            d="M86 300c-18-16-23-39-11-57l38-51c9-12 25-10 30 1 5 9 1 19-4 28l-20 34 36 18c13 7 15 19 6 28-14 14-45 21-75-1Z"
            fill={`url(#${id}-thumb)`}
            stroke="#a66d55"
            strokeWidth="1.5"
          />
          <path
            d="m122 193-17 25c2 8 10 12 17 10l16-22c3-11-5-19-16-13Z"
            fill="#efc5b0"
            fillOpacity=".85"
          />
          <path
            d="m86 275 21 10m-25-2 22 10"
            stroke="#a76a52"
            strokeOpacity=".35"
            strokeWidth="1.5"
          />
        </>
      )}
    </svg>
  )
}
