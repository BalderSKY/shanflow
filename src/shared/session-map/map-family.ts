// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Session, SessionMap } from '../protocol'

export type MapSession = Pick<Session, 'id' | 'projectId' | 'archived'> & { parentId?: string | undefined }

export const boxOfSession = (session: Pick<MapSession, 'id' | 'parentId'>): string => session.parentId ?? session.id

export function mapSessions<S extends MapSession>(sessions: readonly S[], projectId: string): S[] {
  return sessions.filter((s) => s.projectId === projectId && !s.archived && s.parentId === undefined)
}

export type BoxOf = ReadonlyMap<string, string>

export function boxesOfSessions(sessions: readonly MapSession[], projectId: string): BoxOf {
  const live = new Set<string>(mapSessions(sessions, projectId).map((s) => s.id))
  return new Map(sessions.map((s) => [s.id as string, boxOfSession(s)] as const).filter(([, box]) => live.has(box)))
}

type MapParts = Pick<SessionMap, 'boxes' | 'guidelines' | 'dispatcher'>

export function mapWith<M extends MapParts>(map: M, keeps: (sessionId: string) => boolean): M {
  return {
    ...map,
    boxes: map.boxes.filter((b) => keeps(b.sessionId)),
    guidelines: map.guidelines.filter((g) => keeps(g.from) && keeps(g.to)),
    dispatcher: map.dispatcher !== null && keeps(map.dispatcher) ? map.dispatcher : null
  }
}

export function shownMap<M extends MapParts>(map: M, sessions: readonly MapSession[], projectId: string): M {
  const live = new Set<string>(mapSessions(sessions, projectId).map((s) => s.id))
  return mapWith(map, (id) => live.has(id))
}
