// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { AgentEngine, ColdWriteRisk, NearLimitSessionRow } from '@shared/protocol'
import { logger } from '../../platform/logger'
import type { LargeSessions } from '../warm/large-sessions'

type RowFacts = Pick<NearLimitSessionRow, 'engine' | 'actions' | 'listWhenIdle'>

const CLAUDE_ROW: RowFacts = { engine: 'claude', actions: ['stop'], listWhenIdle: true }
const OTHER_ROW: Omit<RowFacts, 'engine'> = { actions: ['stop'], listWhenIdle: false }

export interface NearLimitRosterSource {
  warmSessionIds(): string[]
  runningIds(): string[]
  coldWriteRisk(sessionId: string): ColdWriteRisk
  large: Pick<LargeSessions, 'has' | 'elsewhere' | 'tokensOf'>
  engineOf(sessionId: string): AgentEngine
}

const log = logger('near-limit')

function claudeRow(source: NearLimitRosterSource, sessionId: string, running: boolean): NearLimitSessionRow {
  try {
    const risk = source.coldWriteRisk(sessionId)
    const state = running ? 'running' : risk.atRisk ? 'cold' : 'warm'
    const large = source.large.has(sessionId, risk)
    return { sessionId, state, ...(risk.estTokens !== undefined ? { tokens: risk.estTokens } : {}), ...(large ? { large } : {}), ...CLAUDE_ROW }
  } catch (e) {
    log.warn(`[${sessionId.slice(0, 8)}] roster row unreadable: ${String(e)}`)
    return { sessionId, state: running ? 'running' : 'warm', ...CLAUDE_ROW }
  }
}

function otherRow(source: NearLimitRosterSource, sessionId: string, is: { running: boolean; large: boolean }): NearLimitSessionRow {
  const tokens = source.large.tokensOf(sessionId)
  const size = { ...(tokens !== undefined ? { tokens } : {}), ...(is.large ? { large: true as const } : {}) }
  return { sessionId, state: is.running ? 'running' : 'warm', ...size, engine: source.engineOf(sessionId), ...OTHER_ROW }
}

export function nearLimitRoster(source: NearLimitRosterSource, queued: readonly string[]): NearLimitSessionRow[] {
  const running = new Set(source.runningIds())
  const claude = source.warmSessionIds().map((sessionId) => claudeRow(source, sessionId, running.has(sessionId)))
  const large = new Set(source.large.elsewhere())
  const others = [...new Set([...running, ...queued, ...large])].filter((id) => source.engineOf(id) !== 'claude')
  return [...claude, ...others.map((id) => otherRow(source, id, { running: running.has(id), large: large.has(id) }))]
}
