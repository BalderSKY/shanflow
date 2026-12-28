// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useLayoutEffect, type RefObject } from 'react'
import { focusMap } from '../map-focus'
import type { MapSelection } from '../map-store'

export function usePanelFocus(panel: RefObject<HTMLElement | null>, selected: MapSelection): void {
  useLayoutEffect(() => {
    const el = panel.current!
    const opener = document.activeElement as HTMLElement
    return () => {
      if (!el.contains(document.activeElement)) return
      if (opener !== document.body && opener.isConnected) opener.focus({ preventScroll: true })
      if (el.contains(document.activeElement)) focusMap()
    }
  }, [panel])
  useLayoutEffect(() => {
    const el = panel.current!
    ;(el.querySelector('input') ?? el).focus({ preventScroll: true })
  }, [panel, selected])
}
