// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { AgentEvent, SessionStatus } from '@shared/protocol'

type Started = Extract<AgentEvent, { type: 'turn.started' }>

const SETTLED: ReadonlySet<SessionStatus> = new Set(['idle', 'stopped', 'error'])

export class LiveRunLedger {
  private readonly runs = new Map<string, { started: Started; tokens?: AgentEvent }>()

  public observe(e: AgentEvent): void {
    switch (e.type) {
      case 'turn.started':
        return this.start(e)
      case 'tokens': {
        const run = this.runs.get(e.sessionId)
        if (run) run.tokens = e
        return
      }
      case 'turn.interrupted':
      case 'turn.error':
        return this.forget(e.sessionId)
      case 'status':
        if (SETTLED.has(e.status) || e.atRest) this.forget(e.sessionId)
    }
  }

  public snapshot(): AgentEvent[] {
    return [...this.runs.values()].flatMap(({ started, tokens }) => (tokens ? [started, tokens] : [started]))
  }

  public forget(sessionId: string): void {
    this.runs.delete(sessionId)
  }

  private start({ type, sessionId, turnId, steerTraits }: Started): void {
    const run = this.runs.get(sessionId)
    const startedAt = run?.started.startedAt ?? Date.now()
    this.runs.set(sessionId, { ...run, started: { type, sessionId, turnId, startedAt, ...(steerTraits ? { steerTraits } : {}) } })
  }
}
