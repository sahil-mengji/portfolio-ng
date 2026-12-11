"use client"

import { FloatingNavbar, type NavItem } from "@/components/floating-navbar"

const NAV_ITEMS: NavItem[] = [
  { href: "/", title: "Home" },
  { href: "/blogs", title: "Blogs" },
  { href: "/projects", title: "Projects" },
  { href: "/showcase", title: "Showcase" },
  { href: "/vault", title: "Vault" },
  { href: "/design-system", title: "Design System" },
]

/**
 * Mounted in the root layout so the bar keeps its instance — and its shared
 * `layoutId` indicator — across route changes instead of remounting with each
 * page's SiteShell. The footer-preview route hides it via
 * `html[data-footer-preview="true"]` in globals.css.
 */
export function PersistentNavbar() {
  return <FloatingNavbar items={NAV_ITEMS} />
}

export default PersistentNavbar
