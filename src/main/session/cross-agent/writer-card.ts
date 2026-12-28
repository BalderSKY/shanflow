// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { sessionEngine } from '@shared/engines'
import { sessionRoot, type AgentEngine, type PermissionMode, type Session } from '@shared/protocol'
import type { PermissionOutcome } from '../../ports'
import { PERMISSION_HELD, UNATTENDED_DENY } from '../../prompts/permission-waits'
import { WRITER_DENIED } from '../../prompts/writer-agent'
import { turnEnded } from '../turn/browser-cards'
import type { TurnGates } from '../turn/turn-seams'
import { validateAccess } from './agent-spec'

export interface WriterAsk {
  tool: string
  input: Record<string, unknown>
  title: string
  description?: string | undefined
  cwd: string
  engine?: AgentEngine
  worktree?: boolean | undefined
}

export type AskWriter = (sessionId: string, ask: WriterAsk, signal?: AbortSignal) => Promise<PermissionOutcome>

export const asksBeforeWriting = (session: Session, mode: PermissionMode): boolean => mode === 'default' && sessionEngine(session) !== 'codex'

export function writerCard(gates: Pick<TurnGates, 'requestPermission'>, projectPathOf: (sessionId: string) => string): AskWriter {
  return (sessionId, { tool, input, title, description, cwd, engine, worktree }, signal) =>
    gates.requestPermission(sessionId, projectPathOf(sessionId), {
      toolName: tool,
      input,
      ...(signal ? { signal: turnEnded(signal) } : {}),
      approval: {
        approvalKind: 'subAgent',
        summary: title,
        detail: description ? `${title}\n${description}` : title,
        cwd,
        subAgent: { ...(engine ? { engine } : {}), ...(worktree ? { worktree } : {}) },
        canTurn: false,
        canSession: false
      }
    })
}

type Start = Omit<WriterAsk, 'cwd'> & { writes: boolean | undefined; mode: PermissionMode; signal: AbortSignal | undefined }

export async function startRefusal(askWriter: AskWriter, session: Session, { writes, mode, signal, ...what }: Start): Promise<string | undefined> {
  try {
    validateAccess({ writes, worktree: what.worktree }, session, mode)
  } catch (err) {
    return 'Not started: ' + (err as Error).message
  }
  if (!writes || !asksBeforeWriting(session, mode)) return undefined
  const { decision, held, timedOut, cancelled } = await askWriter(session.id, { ...what, cwd: sessionRoot(session) }, signal)
  if (cancelled || signal?.aborted) return 'Not started: stopped.'
  if (decision === 'allow') return undefined
  if (held) return PERMISSION_HELD
  return timedOut ? UNATTENDED_DENY : WRITER_DENIED
}
