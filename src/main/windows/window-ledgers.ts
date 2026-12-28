// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { AgentEvent } from '@shared/protocol'
import { LiveRunLedger } from './live-run-ledger'
import { LiveTaskLedger } from './live-task-ledger'
import { OpenGateLedger } from './open-gate-ledger'

export class WindowLedgers {
  private readonly runs = new LiveRunLedger()
  private readonly tasks = new LiveTaskLedger()
  private readonly gates = new OpenGateLedger()

  public observe(event: AgentEvent): void {
    this.runs.observe(event)
    this.tasks.observe(event)
    this.gates.observe(event)
  }

  public snapshot(): AgentEvent[] {
    return [...this.runs.snapshot(), ...this.tasks.snapshot(), ...this.gates.snapshot()]
  }

  public forget(sessionId: string): void {
    this.runs.forget(sessionId)
    this.gates.forget(sessionId)
  }
}
