// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { SessionMap, SessionMapAuthor, SessionMapCommand, SessionMapRefusalReason } from '@shared/protocol'
import { applyMapCommand, isMapRefusal, isOnMap, type SessionMapContent, type SessionMapRuleContext } from '@shared/session-map/map-rules'

export type SessionMapAgentCommand = Exclude<SessionMapCommand, { op: 'place' }>
export type SessionMapAgent = Extract<SessionMapAuthor, { kind: 'session' }>

export interface SessionMapAgentChange {
  readonly by: SessionMapAgent
  readonly add: readonly string[]
  readonly commands: readonly SessionMapAgentCommand[]
}

export type SessionMapAgentRefusal =
  | { readonly add: string; readonly reason: SessionMapRefusalReason }
  | { readonly command: SessionMapAgentCommand; readonly reason: SessionMapRefusalReason }

export interface SessionMapAgentResult {
  readonly before: SessionMap
  readonly map: SessionMap
  readonly added: readonly string[]
  readonly refused: readonly SessionMapAgentRefusal[]
}

function joiningWith(command: SessionMapAgentCommand): string[] {
  if (command.op === 'guide') return [command.from, command.to]
  return command.op === 'mark_dispatcher' && command.sessionId !== null ? [command.sessionId] : []
}

export class AgentDraft {
  public readonly refused: SessionMapAgentRefusal[] = []
  private readonly unplaced = new Set<string>()

  public constructor(
    private content: SessionMapContent,
    { add, commands }: Pick<SessionMapAgentChange, 'add' | 'commands'>,
    private readonly context: SessionMapRuleContext
  ) {
    for (const sessionId of add) {
      const reason = this.run([this.boxOf(sessionId)])
      if (reason) this.refused.push({ add: sessionId, reason })
    }
    for (const command of commands) {
      const folded = this.folded(command)
      const reason = this.run(joiningWith(folded), folded)
      if (reason) this.refused.push({ command, reason })
    }
  }

  public get newcomers(): string[] {
    return [...this.unplaced]
  }

  public get withoutNewcomers(): SessionMapContent {
    return { ...this.content, boxes: this.content.boxes.filter((b) => !this.unplaced.has(b.sessionId)) }
  }

  private boxOf(sessionId: string): string {
    return this.context.boxOf.get(sessionId) ?? sessionId
  }

  private folded(command: SessionMapAgentCommand): SessionMapAgentCommand {
    if (command.op !== 'guide' && command.op !== 'unguide') return command
    return { ...command, from: this.boxOf(command.from), to: this.boxOf(command.to) }
  }

  private run(needed: readonly string[], command?: SessionMapAgentCommand): SessionMapRefusalReason | undefined {
    const joining = needed.filter((id) => !isOnMap(this.content, id))
    let next = applyMapCommand(this.content, { op: 'place', boxes: joining.map((sessionId) => ({ sessionId, x: 0, y: 0 })) }, this.context)
    if (command && !isMapRefusal(next)) next = applyMapCommand(next, command, this.context)
    if (isMapRefusal(next)) return next.refused
    this.content = next
    joining.forEach((id) => this.unplaced.add(id))
    if (command?.op === 'take_off') this.unplaced.delete(command.sessionId)
    return undefined
  }
}
