import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { SiteShell } from "@/components/site-shell"
import { ShowcaseNav, ShowcaseNavSkeleton } from "@/components/showcase/showcase-nav"
import { ShowcaseGridSkeleton } from "@/components/showcase/showcase-grid-skeleton"
import { ShowcaseGridClient } from "@/components/showcase/showcase-grid-client"
import { ShowcaseSheetProvider } from "@/components/showcase/showcase-sheet-context"
import { ShowcasePushWrapper } from "@/components/showcase/showcase-push-wrapper"
import { ShowcaseSheet } from "@/components/showcase/showcase-sheet"
import styles from "@/components/showcase/showcase.module.css"

export const metadata: Metadata = { title: "Showcase", description: "A closer look at the apps, websites, and identities I’ve designed and built.", alternates: { canonical: "/showcase" } }
export default function Page() {
  return <SiteShell showHatch={false} showHatchStrips={false}>
    <ShowcaseSheetProvider>
      <ShowcasePushWrapper>
        <main className={styles.page}>
          <header className={styles.intro}>
            <div><p className={styles.eyebrow}>SAHIL MENGJI / SELECTED WORK</p><h1>Made to be<br /><em>experienced.</em></h1></div>
            <div className={styles.introAside}><p>A closer look at the apps, websites, and identities I’ve designed and built.</p><span>Pick a project. Take a look inside. <span aria-hidden>↘</span></span></div>
          </header>
          <div className={styles.collectionBar}><Suspense fallback={<ShowcaseNavSkeleton />}><ShowcaseNav /></Suspense><span className={styles.collectionNote}>An ongoing collection</span></div>
          <Suspense fallback={<ShowcaseGridSkeleton />}><ShowcaseGridClient /></Suspense>
          <footer className={styles.endNote}><span>Always making something.</span><Link href="/blogs">Notes from the process ↗</Link></footer>
        </main>
      </ShowcasePushWrapper>
      <ShowcaseSheet />
    </ShowcaseSheetProvider>
  </SiteShell>
}
