// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { SessionMapTarget } from '@shared/protocol'
import type { MapCallChange, MapCallFacts, MapCallNotMade, MapCallSession } from '@shared/session-map/map-call-text'

export type MapUpdateFacts = Extract<MapCallFacts, { call: 'update' }>
export type MapGuidelineChange = Extract<MapCallChange, { words: string }>

type OtherChange = { kind: 'marked' | 'unmarked'; session: MapCallSession } | MapGuidelineChange | Extract<MapCallChange, { kind: 'taken_off' }>

export type MapRowLine =
  | { kind: 'added'; sessions: MapCallSession[] }
  | OtherChange
  | { kind: 'not_made'; notMade: MapCallNotMade }

const isOther = (change: MapCallChange): change is OtherChange => change.kind !== 'added'
const isGuideline = (change: MapCallChange): change is MapGuidelineChange => 'words' in change

export function mapRowLines({ changes, notMade }: MapUpdateFacts): MapRowLine[] {
  const added = changes.flatMap((c) => (c.kind === 'added' ? [c.session] : []))
  return [
    ...(added.length ? [{ kind: 'added' as const, sessions: added }] : []),
    ...changes.filter(isOther),
    ...notMade.map((one) => ({ kind: 'not_made' as const, notMade: one }))
  ]
}

export const mapRowOpens = ({ changes, notMade }: MapUpdateFacts): boolean =>
  changes.length > 1 || notMade.length > 0 || changes[0]?.kind === 'guideline_changed'

const boxesOf = (change: MapCallChange): string[] => (isGuideline(change) ? [change.from.id, change.to.id] : [change.session.id])

export const pairTarget = ({ from, to }: MapGuidelineChange): SessionMapTarget => ({ kind: 'pair', a: from.id, b: to.id })

export function mapRowTarget(changes: readonly MapCallChange[], by: string): SessionMapTarget {
  const [only] = changes
  if (changes.length === 1 && only && isGuideline(only) && only.kind !== 'guideline_removed') return pairTarget(only)
  return {
    kind: 'changes',
    by,
    changes: changes.length,
    sessionIds: [...new Set(changes.flatMap(boxesOf))],
    pairs: changes.filter(isGuideline).map(({ from, to }) => [from.id, to.id])
  }
}
