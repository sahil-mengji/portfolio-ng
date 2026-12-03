import { useId } from "react"

export function DigicamFront() {
  const id = useId()
  return (
    <svg viewBox="0 0 320 205" fill="none" aria-hidden>
      <defs>
        <linearGradient id={`${id}-metal`} x2="0" y2="1">
          <stop stopColor="#edf0ef" />
          <stop offset=".3" stopColor="#b6bec1" />
          <stop offset=".65" stopColor="#e0e5e5" />
          <stop offset="1" stopColor="#7d888e" />
        </linearGradient>
        <radialGradient id={`${id}-barrel`}>
          <stop offset=".5" stopColor="#2b3339" />
          <stop offset=".7" stopColor="#59656b" />
          <stop offset=".8" stopColor="#161d23" />
          <stop offset=".91" stopColor="#a6b2b6" />
          <stop offset="1" stopColor="#4a565e" />
        </radialGradient>
        <radialGradient id={`${id}-glass`} cx=".35" cy=".25" r=".8">
          <stop stopColor="#5d8394" />
          <stop offset=".28" stopColor="#253b56" />
          <stop offset=".55" stopColor="#101623" />
          <stop offset=".85" stopColor="#263b3a" />
          <stop offset="1" stopColor="#080c13" />
        </radialGradient>
        <pattern
          id={`${id}-grip`}
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 1h4M1 0v4"
            stroke="#788080"
            strokeOpacity=".4"
            strokeWidth=".6"
          />
        </pattern>
      </defs>
      <path
        d="M273 64c70-46 42 114 8 113-24-1 30-58 19-85-5-11-14 2-24 4"
        stroke="#20282b"
        strokeWidth="7"
      />
      <path
        d="M273 64c70-46 42 114 8 113-24-1 30-58 19-85-5-11-14 2-24 4"
        stroke="#667071"
        strokeWidth="1"
      />
      <rect x="51" y="22" width="38" height="9" rx="4" fill="#68747a" />
      <rect
        x="53"
        y="20"
        width="34"
        height="6"
        rx="3"
        fill="#dfe4e4"
        stroke="#909b9e"
      />
      <rect x="22" y="31" width="259" height="154" rx="22" fill="#59656a" />
      <rect
        x="21"
        y="26"
        width="259"
        height="151"
        rx="21"
        fill={`url(#${id}-metal)`}
        stroke="#8c989d"
      />
      <path d="M34 30h231M28 160h246" stroke="#fff" strokeOpacity=".5" />
      <rect x="29" y="55" width="37" height="99" rx="12" fill="#3e494c" />
      <rect
        x="29"
        y="55"
        width="37"
        height="99"
        rx="12"
        fill={`url(#${id}-grip)`}
      />
      <rect x="206" y="43" width="52" height="23" rx="3" fill="#778286" />
      <rect x="210" y="46" width="44" height="16" rx="1" fill="#e9e7cf" />
      {[214, 221, 228, 235, 242, 249].map((x) => (
        <path key={x} d={`M${x} 47v14`} stroke="#bebfae" />
      ))}
      <circle
        cx="192"
        cy="53"
        r="5"
        fill="#813c38"
        stroke="#acb6b7"
        strokeWidth="2"
      />
      <circle
        cx="131"
        cy="108"
        r="62"
        fill="#67747a"
        stroke="#e2e7e7"
        strokeWidth="2"
      />
      <circle cx="131" cy="108" r="57" fill={`url(#${id}-barrel)`} />
      <circle cx="131" cy="108" r="46" stroke="#a9b5b8" strokeWidth="1" />
      <circle
        cx="131"
        cy="108"
        r="38"
        fill="#10171c"
        stroke="#44505a"
        strokeWidth="5"
      />
      <circle
        cx="131"
        cy="108"
        r="29"
        fill={`url(#${id}-glass)`}
        stroke="#7a8d98"
      />
      <circle cx="131" cy="108" r="18" stroke="#354c62" strokeWidth="2" />
      <ellipse
        cx="121"
        cy="97"
        rx="12"
        ry="5"
        transform="rotate(-35 121 97)"
        fill="#bdcce9"
        fillOpacity=".32"
      />
      <circle cx="141" cy="122" r="5" fill="#8b6598" fillOpacity=".3" />
      <text
        x="131"
        y="64"
        textAnchor="middle"
        fill="#d3dbda"
        fontSize="5"
        fontFamily="monospace"
        letterSpacing="1"
      >
        OPTICAL ZOOM 3×
      </text>
      <text
        x="131"
        y="157"
        textAnchor="middle"
        fill="#d3dbda"
        fontSize="5"
        fontFamily="monospace"
      >
        5.8–17.4mm 1:2.8
      </text>
      <text
        x="209"
        y="98"
        fill="#526068"
        fontSize="12"
        fontWeight="700"
        fontFamily="sans-serif"
        letterSpacing="1"
      >
        POCKET
      </text>
      <text
        x="210"
        y="111"
        fill="#6c787d"
        fontSize="6"
        fontFamily="monospace"
        letterSpacing="1"
      >
        DIGITAL / 07
      </text>
      <path
        d="M216 146h30m-30 4h30m-30 4h30"
        stroke="#69767b"
        strokeWidth="2"
      />
      <circle cx="260" cy="154" r="3" fill="#cbd1d1" stroke="#7d898e" />
    </svg>
  )
}
