// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { pairKey, pairsInFocus, touchesSession, type MapFilter, type MapPair } from '@shared/session-map/map-pairs'
import type { MapSpotlight, MapState } from '../map-state'
import type { MapSpot } from './scene'

export type Tone = 'hot' | 'dim' | undefined

export interface MapFading {
  readonly spot: MapSpot | null
  readonly drawing: boolean
  readonly filter: MapFilter
  readonly leftOut: string | null
  readonly found: ReadonlySet<string> | null
  readonly spotlight: MapSpotlight | null
}

export interface MapTones {
  readonly pairs: ReadonlyMap<string, Tone>
  readonly hotBoxes: ReadonlySet<string>
  readonly litBoxes: ReadonlySet<string> | null
}

type Fades = Pick<MapState, 'drawing' | 'selected' | 'filter' | 'withoutHub' | 'hub' | 'spotlight'>

function spotOf({ drawing, selected, spotlight }: Fades, hover: MapSpot | null): MapSpot | null {
  if (drawing) return drawing.from === null ? null : { kind: 'box', sessionId: drawing.from }
  if (selected?.kind === 'edit') return { kind: 'pair', a: selected.from, b: selected.to }
  return selected ?? (spotlight ? null : hover)
}

export const fadingOf = (s: Fades, found: MapFading['found'], hover: MapSpot | null): MapFading => ({
  spot: spotOf(s, hover),
  drawing: s.drawing !== null,
  filter: s.filter,
  leftOut: s.withoutHub ? s.hub : null,
  found,
  spotlight: s.spotlight
})

const endsOf = (spot: MapSpot): string[] => (spot.kind === 'box' ? [spot.sessionId] : [spot.a, spot.b])

const isOnSpot = (pair: MapPair, spot: MapSpot | null): boolean =>
  spot?.kind === 'pair' ? pair.id === pairKey(spot.a, spot.b) : !!spot && touchesSession(pair, spot.sessionId)

function litPairs(pairs: readonly MapPair[], { filter, leftOut, found, spotlight }: MapFading): Set<string> {
  const shown = new Set(spotlight?.pairs.map(([a, b]) => pairKey(a, b)))
  const inFocus = pairsInFocus(pairs, filter, leftOut, found)
  return new Set((spotlight ? inFocus.filter((pair) => shown.has(pair.id)) : inFocus).map((pair) => pair.id))
}

export function mapTones(pairs: readonly MapPair[], fading: MapFading): MapTones {
  const { spot, drawing, spotlight, filter, leftOut, found } = fading
  const hot = new Set(pairs.filter((pair) => isOnSpot(pair, spot)).map((pair) => pair.id))
  const lit = spot || drawing ? hot : litPairs(pairs, fading)
  const isDim = (pair: MapPair): boolean => !drawing && !hot.has(pair.id) && !lit.has(pair.id)
  const boxes = [...pairs.filter((pair) => !isDim(pair)).flatMap(({ a, b }) => [a, b]), ...(spot ? endsOf(spot) : (spotlight?.sessionIds ?? []))]
  const isFading = !drawing && !!(spot || spotlight || leftOut || found || filter !== 'all')
  return {
    pairs: new Map(pairs.map((pair) => [pair.id, hot.has(pair.id) ? 'hot' : isDim(pair) ? 'dim' : undefined])),
    hotBoxes: new Set(spot ? endsOf(spot) : []),
    litBoxes: isFading ? (spot ? null : found) ?? new Set(boxes) : null
  }
}

export function boxTone({ hotBoxes, litBoxes }: MapTones, sessionId: string): Tone {
  if (hotBoxes.has(sessionId)) return 'hot'
  return litBoxes && !litBoxes.has(sessionId) ? 'dim' : undefined
}
