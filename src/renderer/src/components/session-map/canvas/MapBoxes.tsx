// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { inReadingOrder } from '../geometry/neighbours'
import { nameIn, nestedIn } from '../map-facts'
import { useSessionMap } from '../map-store'
import { boxTone } from './fading'
import { MapBoxTile } from './MapBoxTile'
import { useBoxRects } from './useMapDrawing'
import { useMapTones } from './useMapTones'

export function MapBoxes() {
  const rects = useBoxRects()
  const tones = useMapTones()
  const sessions = useSessionMap((s) => s.sessions)
  const totals = useSessionMap((s) => s.totals)
  const dispatcher = useSessionMap((s) => s.shown.dispatcher)
  const hub = useSessionMap((s) => s.hub)
  return (
    <div className="smap-boxes">
      {inReadingOrder(rects).map((rect) => (
        <MapBoxTile
          key={rect.id}
          id={rect.id}
          x={rect.x}
          y={rect.y}
          w={rect.w}
          h={rect.h}
          name={nameIn(sessions, rect.id)}
          messages={totals ? totals.session(rect.id) : null}
          nested={nestedIn(sessions, rect.id).length}
          hub={rect.hub && rect.id === hub}
          marked={rect.id === dispatcher}
          tone={boxTone(tones, rect.id)}
        />
      ))}
    </div>
  )
}
