// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { isToken, place } from './token-keys'

export function tokenAround(el: HTMLElement, at: Node | null): HTMLElement | null {
  if (!el.contains(at)) return null
  let n = at
  while (n && n !== el && !isToken(n)) n = n.parentNode
  return isToken(n) ? n : null
}

function pastMiddle(tok: HTMLElement, { clientX, clientY }: MouseEvent): boolean {
  const lines = [...tok.getClientRects()]
  const away = (r: DOMRect): number => Math.max(r.top - clientY, clientY - r.bottom, 0)
  const line = lines.reduce((near, r) => (away(r) < away(near) ? r : near))
  const length = (rects: DOMRect[]): number => rects.reduce((sum, r) => sum + r.width, 0)
  return length(lines.slice(0, lines.indexOf(line))) + clientX - line.left >= length(lines) / 2
}

export function besideToken(tok: HTMLElement, press: MouseEvent): Range {
  const spot = document.createRange()
  if (pastMiddle(tok, press)) spot.setStartAfter(tok)
  else spot.setStartBefore(tok)
  spot.collapse(true)
  return spot
}

export const put = (spot: Range): void =>
  place(window.getSelection()!, (r) => {
    r.setStart(spot.startContainer, spot.startOffset)
    r.setEnd(spot.endContainer, spot.endOffset)
  })

interface Ends {
  from: HTMLElement | null
  to: HTMLElement | null
  text: string
}

function endsOf(el: HTMLElement, sel: Selection, press: MouseEvent, hit: HTMLElement | null): Ends {
  const range = sel.rangeCount ? sel.getRangeAt(0) : null
  const missed = !range || (hit && press.button === 2 && !range.collapsed && !range.intersectsNode(hit))
  if (missed) return { from: hit, to: hit, text: '' }
  return { from: tokenAround(el, range.startContainer), to: tokenAround(el, range.endContainer), text: range.toString() }
}

export function selectionOutOfToken(el: HTMLElement, press: MouseEvent): void {
  const sel = window.getSelection()!
  const hit = tokenAround(el, press.target as Node)
  if (hit && press.detail > 1) return place(sel, (n) => n.selectNode(hit))
  const { from, to, text } = endsOf(el, sel, press, hit)
  if (from !== to && text) {
    if (from) sel.extend(from.parentNode!, [...from.parentNode!.childNodes].indexOf(from))
    return
  }
  const tok = from ?? to
  if (tok) put(besideToken(tok, press))
}
