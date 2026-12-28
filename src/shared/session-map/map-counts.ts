// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { SessionMapCounts } from '../protocol'

export interface SessionMapTotals {
  sent(from: string, to: string): number
  pair(a: string, b: string): number
  session(sessionId: string): number
}

const way = (from: string, to: string): string => `${from} ${to}`

export function countTotals({ counts }: Pick<SessionMapCounts, 'counts'>): SessionMapTotals {
  const ways = new Map<string, number>()
  const sessions = new Map<string, number>()
  const add = (to: Map<string, number>, key: string, n: number): unknown => to.set(key, (to.get(key) ?? 0) + n)
  for (const { from, to, messages } of counts) {
    add(ways, way(from, to), messages)
    add(sessions, from, messages)
    add(sessions, to, messages)
  }
  const sent = (from: string, to: string): number => ways.get(way(from, to)) ?? 0
  return { sent, pair: (a, b) => sent(a, b) + sent(b, a), session: (id) => sessions.get(id) ?? 0 }
}

export function busiestFirst(sessionIds: readonly string[], totals: SessionMapTotals): string[] {
  return [...sessionIds].sort((a, b) => totals.session(b) - totals.session(a))
}

export function hubOf(dispatcher: string | null, sessionIds: readonly string[], totals: SessionMapTotals): string | null {
  const [busiest] = busiestFirst(sessionIds, totals)
  return dispatcher ?? (busiest !== undefined && totals.session(busiest) > 0 ? busiest : null)
}
