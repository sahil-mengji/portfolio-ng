"use client"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { showcaseItems } from "./showcase-presentation"
import styles from "./showcase.module.css"
const FILTERS = [["", "All work"], ["desktop", "Websites"], ["mobile", "Mobile"], ["logo", "Identity"]] as const
export function ShowcaseNav() {
  const active = useSearchParams().get("type") || ""
  return <nav className={styles.filters} aria-label="Filter showcase projects">{FILTERS.map(([type, label]) => {
    const count = showcaseItems.filter((item) => !type || item.photos?.some((photo) => photo.type === type || (type === "desktop" && photo.type === "web"))).length
    return <Link key={type} href={type ? `/showcase?type=${type}` : "/showcase"} scroll={false} aria-current={active === type ? "page" : undefined} data-active={active === type}>{label}<sup>{String(count).padStart(2, "0")}</sup></Link>
  })}</nav>
}
export function ShowcaseNavSkeleton() { return <div className={styles.filters} aria-label="Loading showcase filters">{FILTERS.map(([, label]) => <span key={label}>{label}</span>)}</div> }
