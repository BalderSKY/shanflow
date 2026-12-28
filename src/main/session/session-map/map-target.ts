// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Session } from '@shared/protocol'
import type { MapCallSession } from '@shared/session-map/map-call-text'
import { boxOfSession, boxesOfSessions } from '@shared/session-map/map-family'
import { exactTarget } from '../messaging/target-match'

export type MapTarget = { session: Session; box: string } | { close: MapCallSession[] }

const MAX_CLOSE = 5
const ALIKE = 0.4
const CALLER = 'this session'

const plain = (name: string): string => name.normalize('NFKD').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase()

const pairsOf = (word: string): string[] => Array.from({ length: Math.max(0, word.length - 1) }, (_, i) => word.slice(i, i + 2))

function likeness(a: string, b: string): number {
  const [left, right] = [pairsOf(plain(a)), pairsOf(plain(b))]
  const all = Math.max(1, left.length + right.length)
  const shared = left.filter((pair) => {
    const at = right.indexOf(pair)
    return at >= 0 && right.splice(at, 1).length > 0
  })
  return (2 * shared.length) / all
}

export class MapTargets {
  private readonly sessions: Session[]

  public constructor(all: readonly Session[], private readonly caller: Session) {
    const boxOf = boxesOfSessions(all, caller.projectId)
    this.sessions = all.filter((s) => !s.archived && boxOf.has(s.id))
  }

  public find(asked: string): MapTarget {
    const exact = exactTarget(asked, this.sessions) ?? (asked.trim().toLowerCase() === CALLER ? this.caller : undefined)
    if (exact) return { session: exact, box: boxOfSession(exact) }
    const part = plain(asked)
    const fits = part ? this.sessions.filter((s) => plain(s.title).includes(part)) : []
    const box = fits[0] && boxOfSession(fits[0])
    if (box && fits.every((s) => boxOfSession(s) === box)) return { session: fits.find((s) => s.id === box) ?? fits[0]!, box }
    return { close: this.closest(asked, fits) }
  }

  public get you(): MapCallSession {
    return this.named(this.caller.id)
  }

  public named(id: string): MapCallSession {
    return { id, name: this.sessions.find((s) => s.id === id)?.title ?? id }
  }

  private closest(asked: string, fits: readonly Session[]): MapCallSession[] {
    return (fits.length ? fits : this.sessions)
      .map((s) => ({ session: { id: s.id, name: s.title }, alike: likeness(asked, s.title) }))
      .filter(({ alike }) => fits.length || alike >= ALIKE)
      .sort((a, b) => b.alike - a.alike)
      .slice(0, MAX_CLOSE)
      .map(({ session }) => session)
  }
}
