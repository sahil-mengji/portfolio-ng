import { WebsiteScreenOutro } from "@/components/footer/website-screen-outro"

export function SiteFooter() {
  return (
    <footer className="relative max-w-screen px-2">
      {/* Cutting-mat footer scene temporarily hidden. */}
      {/* <FooterDeskScene /> */}
      <WebsiteScreenOutro />
      <div className="pb-[env(safe-area-inset-bottom,0px)]">
        <div className="flex h-16 sm:h-0" />
      </div>
    </footer>
  )
}
