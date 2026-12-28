// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { memo, useLayoutEffect } from 'react'
import { pairsInFocus } from '@shared/session-map/map-pairs'
import { busiestCount } from '../geometry/strokes'
import { useSessionMap } from '../map-store'
import type { CameraDesk } from './camera-desk'
import { MapBoxes } from './MapBoxes'
import { MapLineLabel } from './MapLineLabel'
import { MapLineStroke } from './MapLineStroke'
import { MapPreview } from './MapPreview'
import { useMapDrawing } from './useMapDrawing'
import { useMapTones } from './useMapTones'

const Boxes = memo(MapBoxes)

export function MapDrawing({ desk }: { desk: CameraDesk }) {
  const drawn = useMapDrawing()
  const tones = useMapTones()
  const pairs = useSessionMap((s) => s.pairs)
  const leftOut = useSessionMap((s) => (s.withoutHub ? s.hub : null))
  const busiest = busiestCount(pairsInFocus(pairs, 'all', leftOut))
  useLayoutEffect(() => desk.show(drawn), [desk, drawn])
  return (
    <>
      <svg className="smap-lines" aria-hidden="true">
        {drawn.lines.map((line) => (
          <MapLineStroke key={line.pair.id} line={line} busiest={busiest} tone={tones.pairs.get(line.pair.id)} />
        ))}
        <MapPreview line={drawn.preview} />
      </svg>
      <Boxes />
      <div className="smap-tags">
        {drawn.lines.map((line) => (
          <MapLineLabel key={line.pair.id} line={line} tone={tones.pairs.get(line.pair.id)} />
        ))}
      </div>
    </>
  )
}
