// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useShallow } from 'zustand/react/shallow'
import { useSessionMap } from '../map-store'
import { useTitleMatches } from '../title-matches'
import { fadingOf, mapTones, type MapTones } from './fading'
import { useScene } from './scene'

export function useMapTones(): MapTones {
  const pairs = useSessionMap((s) => s.pairs)
  const fades = useSessionMap(useShallow(({ drawing, selected, filter, withoutHub, hub, spotlight }) => ({ drawing, selected, filter, withoutHub, hub, spotlight })))
  const hover = useScene((s) => s.hover)
  const found = useTitleMatches()
  return mapTones(pairs, fadingOf(fades, found, hover))
}
