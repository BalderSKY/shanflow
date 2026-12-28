// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
let pen: CanvasRenderingContext2D | null | undefined
const widths = new Map<string, number>()

const NO_PEN_CHAR = 7

export function labelWidth(text: string): number {
  const factor = document.documentElement.style.getPropertyValue('--ui-k') || '1'
  const key = `${factor} ${text}`
  const known = widths.get(key)
  if (known !== undefined) return known
  pen ??= document.createElement('canvas').getContext('2d')
  if (!pen) return text.length * NO_PEN_CHAR
  pen.font = `500 ${14 * Number(factor)}px ${getComputedStyle(document.body).fontFamily}`
  const { width } = pen.measureText(text)
  widths.set(key, width)
  return width
}
