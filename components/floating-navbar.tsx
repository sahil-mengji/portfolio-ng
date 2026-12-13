"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import React, { useState, useEffect, useRef } from "react"
import { motion } from "motion/react"
import { cn } from "@/lib/utils"
import { defaultPalette } from "@/lib/color-utils"
import { useSoundOn, setSoundOn, playTap } from "@/lib/sound"
import { Volume2, VolumeX } from "lucide-react"
import { useThemeColorContext } from "@/components/theme-provider"

// Fallback NavItem type if @/types/nav missing
export type NavItem = { href: string; title: string; external?: boolean }

// Minimal inline Separator to avoid missing @/components/ui/separator
function Separator({
  orientation = "vertical",
  className,
  style,
}: {
  orientation?: "vertical" | "horizontal"
  className?: string
  style?: React.CSSProperties
}) {
  return (
    <div
      role="separator"
      className={cn(
        orientation === "vertical" ? "w-px self-stretch" : "h-px w-full",
        className
      )}
      style={style}
    />
  )
}

// Brand logo lockup (wide monogram artwork), scaled to navbar height.
// Themified like the rest of the bar: panels follow --surface, letterforms
// follow --grid-ink — repaints instantly on theme drags via CSS vars.
function LogoMark() {
  const FB = defaultPalette
  const panel = `var(--surface, ${FB.surface})`
  const ink = `var(--grid-ink, ${FB.gridInk})`
  return (
    <svg
      viewBox="0 0 6813 4020"
      aria-hidden
      className="block h-9 w-auto rounded-[6px]"
    >
      <rect width="3291" height="4020" fill={panel} />
      <rect x="3522" width="3291" height="4020" fill={panel} />
      <path
        d="M2976.15 952.121H1044.12V1188.57H2976.15V2884.15H315V2155.03H2247.03L2247.03 1917.69H1044.12V1923.08H315V223H2976.15V952.121Z"
        fill={ink}
      />
      <rect x="3836" y="227.496" width="2661.15" height="729.12" fill={ink} />
      <rect
        x="5530.69"
        y="223"
        width="2661.15"
        height="729.12"
        transform="rotate(90 5530.69 223)"
        fill={ink}
      />
      <rect
        x="4565.12"
        y="223"
        width="2661.15"
        height="729.12"
        transform="rotate(90 4565.12 223)"
        fill={ink}
      />
      <rect
        x="6497.15"
        y="223"
        width="2661.15"
        height="729.12"
        transform="rotate(90 6497.15 223)"
        fill={ink}
      />
    </svg>
  )
}

// Live ink-hex readout — isolated subscriber so only this chip re-renders
// on commits; the rest of the navbar follows CSS vars with zero re-renders.
function NavInkLabel({
  className,
  style,
}: {
  className?: string
  style?: React.CSSProperties
}) {
  const { palette } = useThemeColorContext()
  const gridInk = (palette as any).gridInk ?? palette.text
  return (
    <span className={className} style={style}>
      {gridInk.toUpperCase()}
    </span>
  )
}

interface FloatingNavbarProps {
  items?: NavItem[]
  mobileItems?: NavItem[]
  stargazersCount?: number
  docPreviews?: any[]
  blocks?: any[]
}

const defaultItems: NavItem[] = [
  { href: "/", title: "Home" },
  { href: "/work", title: "Work" },
  { href: "/writing", title: "Writing" },
  { href: "/about", title: "About" },
]

export function FloatingNavbar({
  items = defaultItems,
  mobileItems = defaultItems,
}: FloatingNavbarProps) {
  const pathname = usePathname()
  const soundOn = useSoundOn()
  // Shown at the top of the page; hides on scroll-down and returns on scroll-up.
  const [visible, setVisible] = useState(true)
  const lastY = useRef(0)
  // Move the active pill the moment a link is pressed instead of waiting for
  // the new route to commit (which can land after the page's intro animation).
  const [pendingHref, setPendingHref] = useState<string | null>(null)
  const [pendingFrom, setPendingFrom] = useState<string | null>(null)
  // Open state is keyed to the route it was opened on, so navigation
  // closes the menu by derivation instead of an effect.
  const [menuOpenFor, setMenuOpenFor] = useState<string | null>(null)
  const menuOpen = menuOpenFor !== null && menuOpenFor === pathname
  const closeMenu = () => setMenuOpenFor(null)
  const activeHref =
    pendingHref && pendingFrom === pathname ? pendingHref : pathname

  useEffect(() => {
    if (!pendingHref) return
    const id = window.setTimeout(() => setPendingHref(null), 4000)
    return () => window.clearTimeout(id)
  }, [pendingHref])

  const markPending = (href: string) => (event: React.MouseEvent) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return
    }
    setPendingFrom(pathname)
    setPendingHref(href)
  }

  // All colors via CSS vars (fallbacks = default palette): the navbar never
  // re-renders on theme drags — it repaints instantly from preview DOM writes.
  // Token map: surface→--surface, brand→--accent, gridInk→--grid-ink,
  // gridBg→--grid-bg, cardText→--card-text, cardSecondaryText→--card-muted.
  const FB = defaultPalette
  const gridInk = `var(--grid-ink, ${FB.gridInk})`
  const gridBg = `var(--grid-bg, ${FB.gridBg})`
  const surface = `var(--surface, ${FB.surface})`
  const accent = `var(--accent, ${FB.brand})`
  const foreground = `var(--card-text, ${FB.cardText})`
  const muted = `var(--card-muted, ${FB.cardSecondaryText})`
  const mix = (token: string, pct: number) =>
    `color-mix(in srgb, ${token} ${pct}%, transparent)`
  const navBg = mix(surface, 92)
  const navBorder = mix(accent, 18)
  const navRing = mix(accent, 12)
  const ACTIVE_BLUE = "#3b74e0"
  const accentBg = ACTIVE_BLUE
  const faintFg = mix(foreground, 12)
  const faintInk = mix(gridInk, 10)
  const faintInkBorder = mix(gridInk, 12)

  useEffect(() => {
    lastY.current = window.scrollY
    // At the top the bar is always visible, even after the page was scrolled
    // once. A small delta keeps trackpad jitter from toggling it.
    const onScroll = () => {
      const cur = window.scrollY
      const delta = cur - lastY.current
      if (cur <= 0) {
        setVisible(true)
        lastY.current = 0
        return
      }
      // Commit lastY only when a threshold is crossed, so slow trackpad
      // scrolls (small deltas) still accumulate and toggle the bar.
      if (delta > 8 && cur > 80) {
        setVisible(false)
        closeMenu()
        lastY.current = cur
      } else if (delta < -8 || cur < 50) {
        setVisible(true)
        lastY.current = cur
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [menuOpen])

  // Route changes can land at the top without firing scroll; reveal the bar
  // there. Deferred to a frame so the update happens in a callback.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      if (window.scrollY < 50) {
        setVisible(true)
        lastY.current = window.scrollY
      }
    })
    return () => cancelAnimationFrame(id)
  }, [pathname])

  return (
    <div
      data-floating-nav=""
      className={cn(
        "pointer-events-none fixed bottom-[calc(1.75rem+env(safe-area-inset-bottom,0px))] left-1/2 z-[10000] flex w-full max-w-[880px] -translate-x-1/2 flex-col items-stretch justify-center gap-2 px-4 transition-all duration-300 ease-out",
        visible ? "translate-y-0 opacity-100" : "translate-y-[120%] opacity-0"
      )}
    >
      {menuOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Menu"
          className="pointer-events-auto w-full rounded-3xl p-2 shadow-2xl backdrop-blur-xl md:hidden"
          style={{
            background: navBg,
            border: `1px solid ${navBorder}`,
            boxShadow: `0 12px 40px ${mix(gridBg, 22)}, 0 0 0 1px ${navRing}`,
          }}
        >
          {items.map((item) => {
            const active =
              (activeHref?.startsWith(item.href) && item.href !== "/") ||
              activeHref === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={(event) => {
                  markPending(item.href)(event)
                  closeMenu()
                }}
                className="flex min-h-11 items-center justify-between rounded-full px-4 text-[15px] font-medium"
                style={{
                  color: active ? "#ffffff" : muted,
                  background: active ? accentBg : "transparent",
                }}
              >
                {item.title}
                {active && <span aria-hidden className="font-mono text-[8px] tracking-wide">ACTIVE</span>}
              </Link>
            )
          })}
        </nav>
      )}
      <div
        className="pointer-events-auto flex w-full cursor-pointer items-center gap-3 rounded-full p-3 pl-3 shadow-2xl backdrop-blur-xl transition-transform hover:-translate-y-0.5 hover:scale-[1.015]"
        style={{
          background: navBg,
          border: `1px solid ${navBorder}`,
          boxShadow: `0 12px 40px ${mix(gridBg, 22)}, 0 0 0 1px ${navRing}`,
        }}
      >
        {/* Logo */}
        <div className="flex items-center pl-2">
          <Link
            href="/"
            aria-label="Home"
            onClick={markPending("/")}
            className="flex min-h-11 items-center transition-[scale] ease-out active:scale-[0.98] md:min-h-0"
          >
            <LogoMark />
          </Link>
        </div>

        <Separator
          orientation="vertical"
          className="mx-1 h-6"
          style={{ background: faintFg }}
        />

        {/* Desktop Nav */}
        <nav className="hidden flex-1 items-center gap-1.5 md:flex">
          {items.map((item) => {
            const active =
              (activeHref?.startsWith(item.href) && item.href !== "/") ||
              activeHref === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={markPending(item.href)}
                className={cn(
                  "group relative rounded-full px-5 py-2 text-[15px] font-medium transition-colors",
                  active ? "" : "hover:opacity-80"
                )}
                style={{
                  color: active ? "#ffffff" : muted,
                }}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="absolute inset-0 z-0 rounded-full"
                    style={{ background: accentBg }}
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    aria-hidden
                  />
                )}
                {active && (
                  <motion.span
                    layoutId="nav-active-frame"
                    aria-hidden
                    className="pointer-events-none absolute inset-[-3px] z-10 border"
                    style={{ borderColor: ACTIVE_BLUE }}
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  >
                    <i
                      className="absolute -top-[3px] -left-[3px] size-[5px] border bg-background"
                      style={{ borderColor: ACTIVE_BLUE }}
                    />
                    <i
                      className="absolute -top-[3px] -right-[3px] size-[5px] border bg-background"
                      style={{ borderColor: ACTIVE_BLUE }}
                    />
                    <i
                      className="absolute -bottom-[3px] -left-[3px] size-[5px] border bg-background"
                      style={{ borderColor: ACTIVE_BLUE }}
                    />
                    <i
                      className="absolute -right-[3px] -bottom-[3px] size-[5px] border bg-background"
                      style={{ borderColor: ACTIVE_BLUE }}
                    />
                    <small
                      className="absolute -top-[15px] left-1/2 -translate-x-1/2 rounded-[2px] px-1.5 py-0.5 font-mono text-[8px] leading-none tracking-wide text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                      style={{ backgroundColor: ACTIVE_BLUE }}
                    >
                      ACTIVE
                    </small>
                  </motion.span>
                )}
                <span
                  className="relative z-20"
                  style={active ? { color: "#ffffff" } : undefined}
                >
                  {item.title}
                </span>
              </Link>
            )
          })}
        </nav>

        <div className="flex-1 md:hidden" />

        {/* Actions */}
        <div className="flex items-center gap-1 pr-1 sm:gap-2">
          {/* placeholder for command menu / github / theme – keep themified minimal */}
          <NavInkLabel
            className="hidden items-center rounded-full px-3 py-1 text-xs font-medium lg:inline-flex"
            style={{
              background: faintInk,
              color: muted,
              border: `1px solid ${faintInkBorder}`,
            }}
          />
          <Separator
            orientation="vertical"
            className="hidden h-4 lg:block"
            style={{ background: faintFg }}
          />
          {/* Universal sound toggle */}
          <button
            onClick={() => {
              const v = !soundOn
              setSoundOn(v)
              if (v) playTap()
            }}
            aria-label={soundOn ? "Mute sound effects" : "Unmute sound effects"}
            title={soundOn ? "Mute sounds" : "Unmute sounds"}
            className="grid h-11 w-11 place-items-center rounded-full transition-transform hover:scale-105 active:scale-95 md:h-8 md:w-8"
            style={{ color: muted }}
          >
            {soundOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>
          {/* Mobile nav toggle */}
          <div className="flex items-center gap-1 md:hidden">
            <Separator
              orientation="vertical"
              className="mx-1 h-6"
              style={{ background: faintFg }}
            />
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              onClick={() =>
                setMenuOpenFor(menuOpen ? null : pathname)
              }
              className="inline-flex min-h-11 items-center px-2 text-xs"
              style={{ color: muted }}
            >
              {menuOpen ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
