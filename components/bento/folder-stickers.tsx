import { VaultSticker } from "@/components/bento/vault-sticker"

export function FolderStickers() {
  return (
    <div
      aria-hidden
      className="folder-stickers pointer-events-none absolute inset-0 z-20"
    >
      <div className="vault-sticker-clip absolute inset-0">
        <VaultSticker
          id="spring-loaded"
          className="vault-sticker vault-sticker-one"
        />
        <VaultSticker
          id="asterisk-triangle"
          className="vault-sticker vault-sticker-two"
        />
        <VaultSticker
          id="pixel-alien"
          className="vault-sticker vault-sticker-three"
        />
        <VaultSticker
          id="24-fps"
          className="vault-sticker vault-sticker-four"
        />
      </div>
    </div>
  )
}
