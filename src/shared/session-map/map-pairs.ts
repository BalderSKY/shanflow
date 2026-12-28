// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { SessionMap, SessionMapCount, SessionMapGuideline } from '@shared/protocol'
import { GUIDELINE_GRACE_MS } from './map-limits'

export type MapPairKind = 'used' | 'covered' | 'plain' | 'unused' | 'new'
export type MapFilter = 'all' | 'guided' | 'plain'
export type MapDocument = Pick<SessionMap, 'boxes' | 'guidelines' | 'dispatcher'>

export interface MapPair {
  id: string
  a: string
  b: string
  messages: number | null
  guidelines: SessionMapGuideline[]
  kind: MapPairKind
  arrowAtA: boolean
  arrowAtB: boolean
}

export const pairKey = (a: string, b: string): string => (a < b ? `${a}|${b}` : `${b}|${a}`)

export function messagesByPair(counts: readonly SessionMapCount[]): Map<string, number> {
  const totals = new Map<string, number>()
  for (const { from, to, messages } of counts) totals.set(pairKey(from, to), (totals.get(pairKey(from, to)) ?? 0) + messages)
  return totals
}

function guidelinesByPair(guidelines: readonly SessionMapGuideline[]): Map<string, SessionMapGuideline[]> {
  const byPair = new Map<string, SessionMapGuideline[]>()
  for (const guideline of guidelines) {
    const key = pairKey(guideline.from, guideline.to)
    byPair.set(key, [...(byPair.get(key) ?? []), guideline])
  }
  return byPair
}

function guidedKind(guidelines: readonly SessionMapGuideline[], messages: number | null, now: number): MapPairKind {
  if (messages !== 0) return 'used'
  return guidelines.some((g) => now - g.madeAt >= GUIDELINE_GRACE_MS) ? 'unused' : 'new'
}

export function mapPairs(map: MapDocument, counts: readonly SessionMapCount[] | null, now: number): MapPair[] {
  const totals = messagesByPair(counts ?? [])
  const guided = guidelinesByPair(map.guidelines)
  const pairOf = (a: string, b: string): MapPair[] => {
    const id = pairKey(a, b)
    const messages = totals.get(id) ?? 0
    const own = guided.get(id)
    if (!own && !messages) return []
    if (!own) {
      const covered = a === map.dispatcher || b === map.dispatcher
      return [{ id, a, b, messages, guidelines: [], kind: covered ? 'covered' : 'plain', arrowAtA: a === map.dispatcher, arrowAtB: b === map.dispatcher }]
    }
    const known = counts ? messages : null
    const guidelines = own.toSorted((g, h) => Number(h.from === a) - Number(g.from === a))
    const pointsAt = (end: string): boolean => own.some((g) => g.to === end)
    return [{ id, a, b, messages: known, guidelines, kind: guidedKind(own, known, now), arrowAtA: pointsAt(a), arrowAtB: pointsAt(b) }]
  }
  const ids = map.boxes.map((box) => box.sessionId)
  return ids.flatMap((a, i) => ids.slice(i + 1).flatMap((b) => pairOf(a, b)))
}

export const touchesSession = (pair: MapPair, sessionId: string | null): boolean => pair.a === sessionId || pair.b === sessionId

export const pairsInFocus = (pairs: readonly MapPair[], filter: MapFilter, withoutHub: string | null, found: ReadonlySet<string> | null = null): MapPair[] =>
  pairs.filter(
    (pair) =>
      (filter === 'all' || (filter === 'plain') === (pair.kind === 'plain')) && !touchesSession(pair, withoutHub) && (!found || found.has(pair.a) || found.has(pair.b))
  )

export const hasBothKinds = (pairs: readonly MapPair[]): boolean =>
  pairs.some((pair) => pair.kind === 'plain') && pairs.some((pair) => pair.kind !== 'plain')
