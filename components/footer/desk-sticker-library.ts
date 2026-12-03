import { STICKERS } from "@/components/stickers/sticker-registry"

export const DESK_STICKERS = [
  ["phishing-club", "Phishing club"],
  ["coffee-drip", "Pure coffee"],
  ["studio-tools", "In art we trust"],
  ["desk-plant", "Desk plant"],
  ["mixtape-disc", "Unreleased ideas"],
  ["design-crash", "Brain.exe"],
  ["blue-folder", "Unsaved ideas"],
  ["make-something", "Make something good"],
  ...STICKERS.map(([id, title]) => [id, title] as const),
] as const

export type StickerPlacement = {
  x: number
  y: number
  rotation: number
  width: number
}
export type LaptopSticker = StickerPlacement & {
  key: string
  asset: string
  label: string
}
export const INITIAL_STICKERS: LaptopSticker[] = [
  {
    key: "spring",
    asset: "spring-loaded",
    label: "Spring loaded",
    x: 6,
    y: 7,
    width: 18,
    rotation: -12,
  },
  {
    key: "phishing",
    asset: "phishing-club",
    label: "Phishing club",
    x: 28,
    y: 5,
    width: 34,
    rotation: 7,
  },
  {
    key: "triangle",
    asset: "asterisk-triangle",
    label: "Asterisk triangle",
    x: 77,
    y: 9,
    width: 15,
    rotation: 14,
  },
  {
    key: "coffee",
    asset: "coffee-drip",
    label: "Pure coffee",
    x: 37,
    y: 48,
    width: 22,
    rotation: -9,
  },
  {
    key: "plant",
    asset: "desk-plant",
    label: "Desk plant",
    x: 9,
    y: 42,
    width: 20,
    rotation: 9,
  },
  {
    key: "fps",
    asset: "24-fps",
    label: "24 FPS",
    x: 6,
    y: 77,
    width: 27,
    rotation: -7,
  },
  {
    key: "dino",
    asset: "dino",
    label: "Play dinosaur game",
    x: 68,
    y: 59,
    width: 22,
    rotation: 9,
  },
]
