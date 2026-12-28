// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useEffect, useState, type RefObject } from 'react'
import { docZoom } from '../../fontScale'
import { computeRowWindow, type RowWindow } from '../lib/useRowWindow'

export const BOARD_WINDOW_FROM = 100
export const CARD_GUESS = 72

const whole = (count: number): RowWindow => ({ first: 0, end: count, padTop: 0, padBottom: 0 })

const atStart = (count: number, guess: number): RowWindow => {
  const end = Math.min(count, BOARD_WINDOW_FROM)
  return { ...whole(end), padBottom: (count - end) * guess }
}

function windowAt(list: HTMLElement, scroller: HTMLElement, count: number, guess: number): RowWindow {
  const cards = [...list.querySelectorAll<HTMLElement>(':scope > .bd-entry')]
  const gap = parseFloat(getComputedStyle(list).rowGap) || 0
  const rowHeight = cards.length ? cards.reduce((sum, c) => sum + c.offsetHeight, 0) / cards.length + gap : guess
  const top = (list.getBoundingClientRect().top - scroller.getBoundingClientRect().top) / docZoom()
  return computeRowWindow(-top, scroller.clientHeight, count, rowHeight)
}

const same = (a: RowWindow, b: RowWindow): boolean => a.first === b.first && a.end === b.end

export function useCardWindow(listRef: RefObject<HTMLElement | null>, count: number, guess = CARD_GUESS): RowWindow {
  const [win, setWin] = useState<RowWindow>(() => atStart(count, guess))
  useEffect(() => {
    const list = listRef.current
    const scroller = list?.closest<HTMLElement>('.bd-area')
    if (!list || !scroller || count <= BOARD_WINDOW_FROM) return setWin(whole(count))
    const recompute = (): void => {
      const next = windowAt(list, scroller, count, guess)
      setWin((w) => (same(w, next) ? w : next))
    }
    recompute()
    scroller.addEventListener('scroll', recompute, { passive: true })
    const ro = new ResizeObserver(recompute)
    ro.observe(scroller)
    return () => {
      scroller.removeEventListener('scroll', recompute)
      ro.disconnect()
    }
  }, [listRef, count, guess])
  return count <= BOARD_WINDOW_FROM ? whole(count) : win
}
