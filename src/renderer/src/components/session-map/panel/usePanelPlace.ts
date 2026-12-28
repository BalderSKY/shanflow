// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useLayoutEffect, useState, type RefObject } from 'react'
import { clampPanel, SHEET_UP_TO, type PanelPlace } from '../geometry/panel-place'
import type { Size } from '../geometry/shapes'
import { mapState, useSessionMap, type MapSelection } from '../map-store'

type Corner = Pick<PanelPlace, 'left' | 'top'>

const sizeOf = (el: HTMLElement): Size => ({ w: el.offsetWidth, h: el.offsetHeight })

export function usePanelPlace(panel: RefObject<HTMLElement | null>, selected: MapSelection): Corner {
  const canvas = useSessionMap((s) => s.canvas)
  const [corner, setCorner] = useState<Corner>({ left: 0, top: 0 })
  useLayoutEffect(() => {
    if (!canvas) return
    const el = panel.current!
    const stage = el.parentElement!
    setCorner(canvas.frame(sizeOf(el)))
    const resized = new ResizeObserver(() => {
      const [size, room] = [sizeOf(el), sizeOf(stage)]
      setCorner(room.w <= SHEET_UP_TO ? canvas.frame(size) : (was) => clampPanel(was, room, size))
    })
    resized.observe(el)
    resized.observe(stage)
    return () => resized.disconnect()
  }, [canvas, selected, panel])
  useLayoutEffect(() => () => mapState().canvas?.unframe(), [])
  return corner
}
