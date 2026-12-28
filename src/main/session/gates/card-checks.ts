// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { randomUUID } from 'node:crypto'
import type { PermissionRequest } from '@shared/protocol'
import type { PermissionOutcome, SessionStore } from '../../ports'
import { RepoCheck } from '../../nested-repo'
import { DISMISSED, editFacts, requestOf, type PermissionRequestArgs } from './permission-decision'
import { redCard, type RedCard } from './red-card'

const STOPPED: PermissionOutcome = { decision: 'deny', classification: 'user_reject' }
const STOP = Symbol('stop')

export interface JudgedCard {
  request: PermissionRequest
  red: RedCard | undefined
}

interface Reading {
  sessionId: string
  stop: AbortController
  signal: AbortSignal
}

export class CardChecks {
  private readonly readings = new Set<Reading>()

  public constructor(
    private readonly sessions: Pick<SessionStore, 'getSession'>,
    private readonly inClaudeAsk: (sessionId: string) => boolean
  ) {}

  public judge(args: PermissionRequestArgs, repos: RepoCheck): JudgedCard {
    const place = { projectPath: args.projectPath, ...this.sessions.getSession(args.sessionId) }
    const red = redCard(args, place, this.inClaudeAsk(args.sessionId), repos.holdsRepo)
    return { request: requestOf(randomUUID(), args, red ?? { facts: editFacts(args, place) }), red }
  }

  public async read({ sessionId, signal }: PermissionRequestArgs, repos: RepoCheck): Promise<Reading> {
    const stop = new AbortController()
    const reading = { sessionId, stop, signal: signal ? AbortSignal.any([signal, stop.signal]) : stop.signal }
    this.readings.add(reading)
    await repos.read(reading.signal)
    return reading
  }

  public endedBy(reading: Reading): PermissionOutcome | undefined {
    this.readings.delete(reading)
    if (!reading.signal.aborted) return undefined
    return reading.signal.reason === STOP ? STOPPED : DISMISSED
  }

  public stop(sessionId: string): void {
    for (const reading of this.readings) if (reading.sessionId === sessionId) reading.stop.abort(STOP)
  }
}
