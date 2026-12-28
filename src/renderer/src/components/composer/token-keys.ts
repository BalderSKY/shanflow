// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { KeyboardEvent } from 'react'

export const isToken = (n: Node | null | undefined): n is HTMLElement =>
  n instanceof HTMLElement && n.contentEditable === 'false'

function selectedToken(r: Range): HTMLElement | null {
  if (r.startContainer !== r.endContainer || r.endOffset !== r.startOffset + 1) return null
  const n = r.startContainer.childNodes[r.startOffset]
  return isToken(n) ? n : null
}

function tokenBeside(r: Range, back: boolean): HTMLElement | null {
  const c = r.startContainer
  const o = r.startOffset
  if (c.nodeType === Node.TEXT_NODE) {
    const atEdge = back ? o === 0 : o === (c.textContent ?? '').length
    const n = back ? c.previousSibling : c.nextSibling
    return atEdge && isToken(n) ? n : null
  }
  const n = c.childNodes[back ? o - 1 : o]
  return isToken(n) ? n : null
}

export function place(sel: Selection, make: (r: Range) => void): void {
  const r = document.createRange()
  make(r)
  sel.removeAllRanges()
  sel.addRange(r)
}

export function tokenKey(e: KeyboardEvent<HTMLElement>, el: HTMLElement): boolean {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return false
  if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return false
  const sel = window.getSelection()
  if (!sel?.rangeCount || !el.contains(sel.getRangeAt(0).startContainer)) return false
  if (!step(e.key === 'ArrowLeft', sel)) return false
  e.preventDefault()
  return true
}

function step(back: boolean, sel: Selection): boolean {
  const r = sel.getRangeAt(0)
  const tok = selectedToken(r)
  if (tok) place(sel, (n) => (back ? n.setStartBefore(tok) : n.setStartAfter(tok)))
  const beside = !tok && r.collapsed ? tokenBeside(r, back) : null
  if (beside) place(sel, (n) => n.selectNode(beside))
  return !!(tok ?? beside)
}

export function deleteSelectedTokens(el: HTMLElement): void {
  const r = window.getSelection()!.getRangeAt(0)
  if ([...el.querySelectorAll('*')].some((n) => isToken(n) && r.intersectsNode(n))) document.execCommand('delete')
}
