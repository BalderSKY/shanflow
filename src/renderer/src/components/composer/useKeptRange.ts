// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useCallback, useEffect, useRef, type RefObject } from 'react'
import { tokenAround } from './token-press'

export function useKeptRange(elRef: RefObject<HTMLDivElement | null>): { kept: RefObject<Range | null>; keep: () => void } {
  const kept = useRef<Range | null>(null)
  const keep = useCallback(() => {
    const el = elRef.current
    const sel = window.getSelection()
    if (!el || !sel?.rangeCount) return
    const range = sel.getRangeAt(0).cloneRange()
    if (!el.contains(range.startContainer) || !el.contains(range.endContainer)) return
    const tok = tokenAround(el, range.endContainer)
    if (tok) range.setEndAfter(tok)
    kept.current = range
  }, [elRef])
  useEffect(() => {
    document.addEventListener('selectionchange', keep)
    return () => document.removeEventListener('selectionchange', keep)
  }, [keep])
  return { kept, keep }
}
