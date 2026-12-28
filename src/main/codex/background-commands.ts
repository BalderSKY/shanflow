// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { AgentEvent, TaskEndStatus, TaskOutputTail, UnstoppedTask } from '@shared/protocol'
import type { CommandEnd, CommandsEnded } from '../ports'
import { commandSummary } from '../transcript'
import type { CommandItem } from './cards'
import { newest } from './command-output'
import type { CommandLedger, ReapTarget } from './command-ledger'
import { unloadedThreadOf } from './loaded-threads'
import type { ServerNotification } from './server/protocol/ServerNotification'
import type { ThreadItem } from './server/protocol/v2/ThreadItem'

export interface BackgroundSink {
  sessionId: string
  emit(e: AgentEvent): void
  commandsEnded?: CommandsEnded | undefined
}

export interface BackgroundCommandsDeps {
  ledger: Pick<CommandLedger, 'backgroundIn' | 'openIn'>
  sinkOf(threadId: string): BackgroundSink | undefined
  endAlone(target: ReapTarget): Promise<boolean>
  endAll(threadId: string, sessionId: string): Promise<void>
  turnLive(threadId: string): boolean
  engaged(threadId: string): boolean
  uncollected(threadId: string): Promise<ReadonlySet<string>>
}

interface Row {
  target: ReapTarget
  sink: BackgroundSink
}

interface Held {
  sink: BackgroundSink
  ends: Array<{ end: CommandEnd; processId: string | null }>
  checking: boolean
}

const ENDED_WAIT_MS = 3_000
const ENDED_POLL_MS = 50
const OUTPUT_TAIL = 8_192
const OUTPUTS_KEPT = 200
const ENDED_BY_CODEX: ReadonlySet<number | null> = new Set([1, 2, 9, 15].map((signal) => 128 + signal))

export class BackgroundCommands {
  private readonly rows = new Map<string, Row>()
  private readonly outputs = new Map<string, { sessionId: string; tail: TaskOutputTail }>()
  private readonly held = new Map<string, Held>()

  public constructor(private readonly deps: BackgroundCommandsDeps) {}

  public observe(n: ServerNotification): void {
    if (n.method === 'turn/completed') {
      if (n.params.turn.status !== 'completed') this.held.delete(n.params.threadId)
      return this.flush()
    }
    if (n.method === 'item/started') return this.promote(n.params.threadId)
    if (n.method === 'item/completed') return this.completed(n.params.threadId, n.params.item)
    const unloaded = unloadedThreadOf(n)
    if (unloaded === undefined) return
    for (const [taskId, row] of this.rows) if (row.target.threadId === unloaded) this.end(taskId, row, 'stopped')
  }

  public stop(sessionId: string, taskId: string, endAll = false): Promise<UnstoppedTask | undefined> | false {
    const row = this.rows.get(taskId)
    return row?.sink.sessionId === sessionId && this.stopRow(taskId, row, endAll)
  }

  public output(sessionId: string, taskId: string): TaskOutputTail | undefined {
    const kept = this.outputs.get(taskId)
    return kept?.sessionId === sessionId ? kept.tail : undefined
  }

  public quiet(threadId?: string): void {
    for (const { target } of this.rows.values()) if (threadId === undefined || target.threadId === threadId) target.stopping = true
    if (threadId === undefined) this.held.clear()
    else this.held.delete(threadId)
  }

  public flush(): void {
    for (const [threadId, held] of this.held) {
      if (held.checking || this.deps.engaged(threadId)) continue
      held.checking = true
      held.sink.commandsEnded?.(this.unread(threadId, held))
    }
  }

  public dropThread(threadId: string): void {
    this.held.delete(threadId)
    for (const [taskId, row] of this.rows) if (row.target.threadId === threadId) this.rows.delete(taskId)
  }

  public clear(): void {
    this.held.clear()
    for (const [taskId, row] of this.rows) this.end(taskId, row, 'failed')
  }

  private async stopRow(taskId: string, { target, sink }: Row, endAll: boolean): Promise<UnstoppedTask | undefined> {
    const { deps } = this
    const { threadId } = target
    target.stopping = true
    const alone = !endAll && (await deps.endAlone(target))
    if (!alone && this.rows.has(taskId)) {
      const turn = deps.turnLive(threadId)
      const commands = (turn ? deps.ledger.backgroundIn([threadId]) : deps.ledger.openIn([threadId])).length
      if (!endAll && (turn || commands > 1)) {
        target.stopping = false
        return { why: 'ask', commands, turn }
      }
      await deps.endAll(threadId, sink.sessionId)
    }
    for (const until = Date.now() + ENDED_WAIT_MS; this.rows.has(taskId); ) {
      if (Date.now() >= until) return { why: 'running' }
      await new Promise((resolve) => setTimeout(resolve, ENDED_POLL_MS))
    }
    return undefined
  }

  private promote(threadId: string): void {
    const sink = this.deps.sinkOf(threadId)
    if (!sink) return
    for (const t of this.deps.ledger.backgroundIn([threadId])) {
      if (this.rows.has(t.itemId)) continue
      this.rows.set(t.itemId, { target: t, sink })
      const { sessionId } = sink
      const command = titleOf(t)
      sink.emit({ type: 'task.started', sessionId, taskId: t.itemId, toolUseId: t.itemId, description: command, command, taskType: 'local_bash', startedAt: t.startedAtMs })
      sink.emit({ type: 'task.updated', sessionId, taskId: t.itemId, patch: { isBackgrounded: true } })
    }
  }

  private completed(threadId: string, item: ThreadItem): void {
    const row = this.rows.get(item.id)
    if (row?.target.threadId !== threadId) return
    const ok = item.type === 'commandExecution' && item.status === 'completed'
    this.end(item.id, row, ok ? 'completed' : row.target.stopping ? 'stopped' : 'failed', item.type === 'commandExecution' ? item : undefined)
  }

  private end(taskId: string, row: Row, status: TaskEndStatus, item?: CommandItem): void {
    this.rows.delete(taskId)
    const { sink, target } = row
    const { sessionId } = sink
    const end = item && commandEnd(target, item)
    if (end) this.keepOutput(sessionId, end)
    sink.emit({
      type: 'task.notification',
      sessionId,
      taskId,
      toolUseId: taskId,
      status,
      summary: end && status === 'failed' ? commandSummary(end) : '',
      outputFile: '',
      ...(end && { usage: { totalTokens: 0, toolUses: 0, durationMs: end.durationMs } })
    })
    if (end) this.tell(row, end, item.processId)
  }

  private keepOutput(sessionId: string, { taskId, output }: CommandEnd): void {
    this.outputs.set(taskId, { sessionId, tail: { output: newest(output, OUTPUT_TAIL), totalBytes: Buffer.byteLength(output), truncated: output.length > OUTPUT_TAIL } })
    if (this.outputs.size > OUTPUTS_KEPT) this.outputs.delete(this.outputs.keys().next().value!)
  }

  private tell({ target, sink }: Row, end: CommandEnd, processId: string | null): void {
    const { threadId, stopping } = target
    if (stopping) return
    if (!this.deps.engaged(threadId)) return sink.commandsEnded?.([end])
    if (ENDED_BY_CODEX.has(end.exitCode)) return
    const held = this.held.get(threadId) ?? { sink, ends: [], checking: false }
    held.ends.push({ end, processId })
    this.held.set(threadId, held)
  }

  private async unread(threadId: string, held: Held): Promise<CommandEnd[]> {
    const uncollected = await this.deps.uncollected(threadId)
    held.checking = false
    if (this.held.get(threadId) !== held || this.deps.engaged(threadId)) return []
    this.held.delete(threadId)
    return held.ends.filter(({ processId }) => processId !== null && uncollected.has(processId)).map(({ end }) => end)
  }
}

const titleOf = ({ actions, command }: ReapTarget): string => (actions.length ? actions.join(' && ') : command)

const commandEnd = (target: ReapTarget, item: CommandItem): CommandEnd => ({
  taskId: target.itemId,
  command: titleOf(target),
  status: item.status === 'completed' ? 'completed' : 'failed',
  exitCode: item.exitCode,
  output: item.aggregatedOutput ?? '',
  durationMs: item.durationMs ?? Date.now() - target.startedAtMs
})
