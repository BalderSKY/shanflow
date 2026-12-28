// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { ColdWriteRisk, Session } from '@shared/protocol'
import { isClaudeSession } from '@shared/engines'
import type { Ports } from '../../ports'
import type { WarmParkManager } from './warm-park'
import { PARK_TTL_MS } from './warm-park-timing'

const ELSEWHERE_FLOOR_TOKENS = 100_000

export class LargeSessions {
  public constructor(
    private readonly ports: Pick<Ports, 'sessionStore'>,
    private readonly warmPark: Pick<WarmParkManager, 'predictor' | 'parkedSessionIds'>
  ) {}

  public has(sessionId: string, risk?: ColdWriteRisk): boolean {
    const { predictor } = this.warmPark
    const session = this.ports.sessionStore.getSession(sessionId)
    return session !== undefined && predictor.overFloor(session) && predictor.compactionBurnReason(sessionId, {}, risk) === undefined
  }

  public parked(): string[] {
    return this.warmPark.parkedSessionIds().filter((id) => this.has(id))
  }

  public elsewhere(): string[] {
    return this.ports.sessionStore.listAllSessions().filter(largeElsewhere).map((s) => s.id)
  }

  public tokensOf(sessionId: string): number | undefined {
    return this.ports.sessionStore.getSession(sessionId)?.lastContextTokens
  }

  public count(): number {
    return this.parked().length + this.elsewhere().length
  }
}

function largeElsewhere(s: Session): boolean {
  if (s.archived || isClaudeSession(s)) return false
  return (s.lastContextTokens ?? 0) > ELSEWHERE_FLOOR_TOKENS && Date.now() - (s.lastContextAt ?? 0) < PARK_TTL_MS
}
