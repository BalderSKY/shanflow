// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useEffect, useState } from 'react'
import { mapState } from '../map-store'
import type { CameraDesk } from './camera-desk'
import { CanvasPress } from './canvas-press'
import { boxAt, spotAt } from './map-target'
import { setScene } from './scene'

function pick(target: Element): void {
  const { drawing, beginDrawing, pickBox, selectPair, clearAll } = mapState()
  const spot = spotAt(target)
  if (!spot) clearAll()
  else if (spot.kind === 'pair') selectPair(spot.a, spot.b)
  else if (target.closest('.smap-port') && !drawing) beginDrawing(spot.sessionId)
  else pickBox(spot.sessionId)
}

type Handlers = Pick<React.DOMAttributes<HTMLElement>, 'onPointerDown' | 'onPointerOver' | 'onPointerLeave' | 'onClick' | 'onContextMenu'>

export function useCanvasPointer(desk: CameraDesk): Handlers {
  const [press] = useState(() => new CanvasPress(desk))
  useEffect(() => () => press.stop(), [press])
  return {
    onPointerDown: (e) => press.start(e.nativeEvent),
    onPointerOver: (e) => {
      if (!press.dragging) setScene({ hover: spotAt(e.target as Element) })
    },
    onPointerLeave: () => setScene({ hover: null }),
    onClick: (e) => {
      if (!press.dragging) pick(e.target as Element)
    },
    onContextMenu: (e) => {
      const sessionId = boxAt(e.target as Element)
      if (sessionId === null) return
      e.preventDefault()
      mapState().setMenu({ sessionId, pos: { x: e.clientX, y: e.clientY } })
    }
  }
}
