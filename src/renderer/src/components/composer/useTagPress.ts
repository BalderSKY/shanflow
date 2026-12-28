// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useEffect, useRef, type MouseEvent as Press, type RefObject } from 'react'
import { useStore } from '../../store'
import { besideToken, put, selectionOutOfToken, tokenAround } from './token-press'
import { useKeptRange } from './useKeptRange'

const SLIP_PX = 4

function clickedTag(el: HTMLElement, down: MouseEvent, up: MouseEvent): HTMLElement | null {
  const slipped = Math.hypot(up.clientX - down.clientX, up.clientY - down.clientY) > SLIP_PX
  if (down.button !== 0 || down.shiftKey || slipped) return null
  const tag = tokenAround(el, down.target as Node)
  return tag?.contains(up.target as Node) ? tag : null
}

function putBack(el: HTMLElement | null, spot: Range | null): void {
  el?.focus()
  if (spot) put(spot)
}

function spotAfter(tag: HTMLElement): Range {
  const r = document.createRange()
  r.setStartAfter(tag)
  return r
}

export function useTagPress(
  elRef: RefObject<HTMLDivElement | null>,
  { onFileClick, peeking }: { onFileClick: (tag: HTMLElement, e: Press) => void; peeking: boolean }
) {
  const { kept, keep } = useKeptRange(elRef)
  const clicked = useRef<HTMLElement | null>(null)
  const viewed = useRef(false)
  const late = useRef<(() => void) | null>(null)
  const viewing = useStore((s) => !!s.glance)

  useEffect(() => {
    if (viewing || !viewed.current) return
    viewed.current = false
    if (document.activeElement === elRef.current) putBack(elRef.current, kept.current)
  }, [viewing, elRef, kept])

  useEffect(() => {
    if (!peeking) return
    return () => {
      if (document.activeElement === document.body) putBack(elRef.current, kept.current)
    }
  }, [peeking, elRef, kept])

  const onKeyDown = (): void => {
    const again = late.current
    late.current = null
    if (document.activeElement === elRef.current) again?.()
  }

  const settle = (move: () => void): void => {
    const once = (): void => {
      move()
      keep()
    }
    once()
    late.current = once
    setTimeout(onKeyDown)
  }

  const onMouseDown = (e: Press<HTMLElement>): void => {
    const el = e.currentTarget
    const down = e.nativeEvent
    keep()
    const before = kept.current
    clicked.current = null
    const onUp = (up: MouseEvent): void => {
      if (down.defaultPrevented) return
      const tag = clickedTag(el, down, up)
      const file = tag?.matches('.fref[data-kind="file"]') ? tag : null
      const beside = (): Range | null => (tag && up.detail < 2 ? besideToken(tag, up) : null)
      const spot = file ? (before ?? spotAfter(file)) : beside()
      clicked.current = file
      settle(() => (spot ? put(spot) : selectionOutOfToken(el, up)))
    }
    document.addEventListener('mouseup', onUp, { once: true })
  }

  const onContextMenu = (e: Press<HTMLElement>): void => {
    const el = e.currentTarget
    settle(() => selectionOutOfToken(el, e.nativeEvent))
  }

  const onClick = (e: Press): void => {
    if (!clicked.current) return
    onFileClick(clicked.current, e)
    viewed.current = !!useStore.getState().glance
  }

  return { kept, onMouseDown, onContextMenu, onClick, onKeyDown }
}
