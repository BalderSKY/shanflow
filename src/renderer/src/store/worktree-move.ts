// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Session, SessionId, SessionStatus } from '@shared/protocol'
import type { MessageKey } from '@shared/i18n'
import { getT } from '../i18n'
import { sessionBands, topLevel } from './session-sort'
import { sessionStatus, shownStatuses } from './session-status'
import type { State } from './types'

export type Hold = 'turn' | 'task'

export interface MoveDraft {
  sessionId: SessionId
  carry: number | null
  sharedWith?: SessionId
}

type Work = Pick<State, 'tasks' | 'statuses' | 'presenceLit' | 'runMeta' | 'runPhase'>
type Listed = Pick<State, 'sessions' | 'projects' | 'groups' | 'sessionSort'>

const AT_WORK: ReadonlySet<SessionStatus | undefined> = new Set(['running', 'awaiting-input', 'awaiting-permission'])
const SAID: Record<Hold, { held: MessageKey; tip: MessageKey }> = {
  turn: { held: 'chrome.move.held', tip: 'chrome.move.waitsThis' },
  task: { held: 'chrome.move.heldTask', tip: 'chrome.move.waitsTask' }
}

export const moveHeld = (by: Hold = 'turn'): string => getT()(SAID[by].held)
export const moveHeldTip = (by: Hold = 'turn'): string => getT()(SAID[by].tip)

export const turnHolds = (s: Parameters<typeof sessionStatus>[0], sessionId: string): boolean => AT_WORK.has(sessionStatus(s, sessionId))

const taskRuns = (s: Pick<State, 'tasks'>, sessionId: string): boolean =>
  Object.values(s.tasks[sessionId] ?? {}).some((t) => t.isBackgrounded && (t.status === 'running' || t.status === 'pending'))

export const moveHold = (s: Work, sessionId: string): Hold | undefined =>
  turnHolds(s, sessionId) ? 'turn' : taskRuns(s, sessionId) ? 'task' : undefined

export function movesBeside(s: Work & Listed, { sessionId, sharedWith }: MoveDraft): Session[] {
  const shown = shownStatuses(s)
  const projectId = s.sessions.find((x) => x.id === sessionId)?.projectId
  const working = s.sessions.filter(
    (x) => x.projectId === projectId && x.id !== sessionId && !x.worktree && !x.enteredWorktree && (AT_WORK.has(shown[x.id]) || taskRuns(s, x.id))
  )
  if (!working.length) return s.sessions.filter((x) => x.id === sharedWith)
  const project = s.projects.find((p) => p.id === projectId)!
  const { bands, ungrouped } = sessionBands({ sessions: working, groups: s.groups, worktrees: [], project, mode: s.sessionSort })
  return topLevel(bands, ungrouped, project.groupOrder, s.sessionSort === 'none').flatMap((t) => (t.kind === 'session' ? t.session : t.sessions))
}
