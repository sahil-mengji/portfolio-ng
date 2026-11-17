// A tiny bitmap alphabet keeps the display genuinely pixel-based at every size.
export const GLYPHS: Record<string, string> = {
  ">": "10000/01000/00100/00010/00100/01000/10000",
  A: "01110/10001/10001/11111/10001/10001/10001",
  B: "11110/10001/10001/11110/10001/10001/11110",
  C: "01111/10000/10000/10000/10000/10000/01111",
  D: "11110/10001/10001/10001/10001/10001/11110",
  E: "11111/10000/10000/11110/10000/10000/11111",
  F: "11111/10000/10000/11110/10000/10000/10000",
  G: "01111/10000/10000/10111/10001/10001/01110",
  H: "10001/10001/10001/11111/10001/10001/10001",
  I: "11111/00100/00100/00100/00100/00100/11111",
  J: "00111/00010/00010/00010/10010/10010/01100",
  K: "10001/10010/10100/11000/10100/10010/10001",
  L: "10000/10000/10000/10000/10000/10000/11111",
  M: "10001/11011/10101/10101/10001/10001/10001",
  N: "10001/11001/10101/10011/10001/10001/10001",
  O: "01110/10001/10001/10001/10001/10001/01110",
  P: "11110/10001/10001/11110/10000/10000/10000",
  Q: "01110/10001/10001/10001/10101/10010/01101",
  R: "11110/10001/10001/11110/10100/10010/10001",
  S: "01111/10000/10000/01110/00001/00001/11110",
  T: "11111/00100/00100/00100/00100/00100/00100",
  U: "10001/10001/10001/10001/10001/10001/01110",
  V: "10001/10001/10001/10001/10001/01010/00100",
  W: "10001/10001/10001/10101/10101/10101/01010",
  X: "10001/10001/01010/00100/01010/10001/10001",
  Y: "10001/10001/01010/00100/00100/00100/00100",
  Z: "11111/00001/00010/00100/01000/10000/11111",
  "0": "01110/10001/10011/10101/11001/10001/01110",
  "1": "00100/01100/00100/00100/00100/00100/01110",
  "2": "01110/10001/00001/00010/00100/01000/11111",
  "3": "11110/00001/00001/01110/00001/00001/11110",
  "4": "00010/00110/01010/10010/11111/00010/00010",
  "5": "11111/10000/10000/11110/00001/00001/11110",
  "6": "01110/10000/10000/11110/10001/10001/01110",
  "7": "11111/00001/00010/00100/01000/01000/01000",
  "8": "01110/10001/10001/01110/10001/10001/01110",
  "9": "01110/10001/10001/01111/00001/00001/01110",
  ".": "0/0/0/0/0/1/1",
  "/": "00001/00001/00010/00100/01000/10000/10000",
  "-": "00000/00000/00000/11111/00000/00000/00000",
  ":": "0/1/1/0/1/1/0",
  "!": "1/1/1/1/1/0/1",
  "+": "00000/00100/00100/11111/00100/00100/00000",
}

export function pixelText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  size = 1
) {
  ctx.fillStyle = color
  for (const [i, character] of [...text].entries()) {
    GLYPHS[character]?.split("/").forEach((row, ry) => {
      ;[...row].forEach((pixel, rx) => {
        if (pixel === "1")
          ctx.fillRect(x + i * 6 * size + rx * size, y + ry * size, size, size)
      })
    })
  }
}

/** Split each bitmap character into two hinged halves; no per-frame React state. */
export function pixelFlapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  previous: string,
  x: number,
  y: number,
  color: string,
  age: number
) {
  for (let i = 0; i < text.length; i++) {
    const next = text[i],
      old = previous[i] ?? " "
    const progress = Math.max(0, Math.min(1, (age - i * 0.018) / 0.38))
    const left = x + i * 6
    if (next === old || progress >= 1) {
      pixelText(ctx, next, left, y, color)
      continue
    }
    if (progress <= 0) {
      pixelText(ctx, old, left, y, color)
      continue
    }
    const half = (character: string, top: boolean) => {
      ctx.save()
      ctx.beginPath()
      ctx.rect(left, y + (top ? 0 : 3.5), 5, 3.5)
      ctx.clip()
      pixelText(ctx, character, left, y, color)
      ctx.restore()
    }
    half(next, true)
    half(old, false)
    ctx.save()
    ctx.beginPath()
    ctx.rect(left, y, 5, 7)
    ctx.clip()
    ctx.translate(left, y + 3.5)
    const scale = Math.cos(progress * Math.PI)
    ctx.scale(1, scale)
    ctx.globalAlpha = 0.55 + Math.abs(scale) * 0.45
    ctx.beginPath()
    ctx.rect(0, scale >= 0 ? -3.5 : 0, 5, 3.5)
    ctx.clip()
    pixelText(ctx, scale >= 0 ? old : next, 0, -3.5, color)
    ctx.restore()
  }
}
