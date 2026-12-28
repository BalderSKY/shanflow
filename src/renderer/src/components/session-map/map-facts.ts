// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { hasWords } from '@shared/fold'
import type { SessionMap } from '@shared/protocol'
import { busiestFirst, countTotals, hubOf } from '@shared/session-map/map-counts'
import { boxOfSession, mapSessions, shownMap } from '@shared/session-map/map-family'
import { hasBothKinds, mapPairs, pairKey } from '@shared/session-map/map-pairs'
import type { MapPlacing } from '@shared/session-map/map-placing'
import { isOnMap } from '@shared/session-map/map-rules'
import type { MapDerived, MapSelection, MapSession, MapSource, MapState } from './map-state'

export const EMPTY_MAP: SessionMap = { boxes: [], guidelines: [], dispatcher: null, undoSteps: 0 }

const LEAST_WITHOUT_HUB = 3
const NO_COUNTS = countTotals({ counts: [] })

function derived({ projectId, map, counts, sessions }: MapSource): MapDerived {
  const shown = projectId && map ? shownMap(map, sessions, projectId) : EMPTY_MAP
  const totals = counts && countTotals(counts)
  const ranking = busiestFirst(mapSessions(sessions, projectId ?? '').map((s) => s.id), totals ?? NO_COUNTS)
  const placedHub = shown.boxes.find((box) => box.hub)?.sessionId ?? null
  const hub = totals ? hubOf(shown.dispatcher, ranking, totals) : (shown.dispatcher ?? placedHub)
  return { shown, totals, ranking, hub, pairs: mapPairs(shown, counts?.counts ?? null, Date.now()) }
}

export const canLeaveOutHub = ({ shown, hub }: Pick<MapDerived, 'shown' | 'hub'>): boolean =>
  shown.boxes.length >= LEAST_WITHOUT_HUB && hub !== null && isOnMap(shown, hub)

function stillThere(selected: MapSelection, { shown, pairs }: MapDerived, counting: boolean): boolean {
  const both = (a: string, b: string): boolean => isOnMap(shown, a) && isOnMap(shown, b)
  if (selected.kind === 'box') return isOnMap(shown, selected.sessionId)
  if (selected.kind === 'edit') return both(selected.from, selected.to)
  const id = pairKey(selected.a, selected.b)
  return counting ? both(selected.a, selected.b) : pairs.some((p) => p.id === id)
}

export function settled(s: MapState, patch: Partial<MapSource>): Partial<MapState> {
  const source = { ...s, ...patch }
  const facts = derived(source)
  const { selected, drawing } = s
  return {
    ...patch,
    ...facts,
    filter: hasBothKinds(facts.pairs) ? s.filter : 'all',
    withoutHub: s.withoutHub && canLeaveOutHub(facts),
    query: facts.shown.boxes.length ? s.query : '',
    selected: selected && stillThere(selected, facts, !source.counts) ? selected : null,
    drawing: drawing?.from && !isOnMap(facts.shown, drawing.from) ? null : drawing
  }
}

export const nameIn = (sessions: readonly MapSession[], sessionId: string): string => sessions.find((x) => x.id === sessionId)?.title ?? ''

export function titleMatches({ shown, sessions, query }: Pick<MapState, 'shown' | 'sessions' | 'query'>): ReadonlySet<string> | null {
  if (!query.trim()) return null
  return new Set(shown.boxes.map((box) => box.sessionId).filter((id) => hasWords(nameIn(sessions, id), query)))
}

export const nestedIn = (sessions: readonly MapSession[], sessionId: string): MapSession[] =>
  sessions.filter((x) => x.parentId === sessionId && !x.archived)

export const rootIn = (sessions: readonly MapSession[], sessionId: string): string => {
  const session = sessions.find((x) => x.id === sessionId)
  return session ? boxOfSession(session) : sessionId
}

export function placingOf({ shown, hub, ranking, counts, sessions }: MapState): MapPlacing {
  return { ...shown, hub, ranking, counts: counts?.counts ?? [], nameOf: (id) => nameIn(sessions, id) }
}
