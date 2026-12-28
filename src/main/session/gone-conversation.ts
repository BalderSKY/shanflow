// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Session } from '@shared/protocol'
import { ownRoot, sessionRoot } from '@shared/protocol'
import { isClaudeSession } from '@shared/engines'
import type { Awaitable, Ports } from '../ports'
import { logger } from '../platform/logger'

const slog = logger('gone-conversation')

type ConversationFiles = Pick<Ports, 'transcripts' | 'subagents' | 'interrupted' | 'answeredQuestions'>

export function conversationGone({ transcripts }: Pick<Ports, 'transcripts'>, session: Session): boolean {
  if (!session.agentSessionId || !isClaudeSession(session)) return false
  return !!transcripts.conversationGone?.(ownRoot(session), session.agentSessionId)
}

export async function nothingToFork(ports: Pick<Ports, 'transcripts'>, session: Session): Promise<boolean> {
  if (isClaudeSession(session)) return conversationGone(ports, session)
  if (!session.agentSessionId) return false
  const read = await Promise.resolve(ports.transcripts.getHistory(sessionRoot(session), session.agentSessionId)).catch(() => undefined)
  return read?.missing === 'gone'
}

export function dropConversationFiles(ports: ConversationFiles, session: Session, agentSessionId: string): Awaitable<boolean> {
  ports.subagents.delete(agentSessionId)
  ports.interrupted.delete(agentSessionId)
  ports.answeredQuestions?.delete(agentSessionId)
  return ports.transcripts.deleteTranscript(sessionRoot(session), agentSessionId)
}

export function letGoneConversationGo(ports: ConversationFiles & Pick<Ports, 'sessionStore'>, session: Session): void {
  const old = session.agentSessionId
  if (!old || !conversationGone(ports, session)) return
  slog.info(`[${session.id.slice(0, 8)}] conversation ${old.slice(0, 8)} is gone → the next turn starts a new one`)
  void dropConversationFiles(ports, session, old)
  ports.sessionStore.retireAgentSessionId?.(session.id)
  delete session.agentSessionId
  ports.sessionStore.upsertSession(session)
}
