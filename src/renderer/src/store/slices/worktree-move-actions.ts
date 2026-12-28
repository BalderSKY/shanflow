// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { MoveToWorktreeResult, ProjectId, SessionId } from '@shared/protocol'
import { worktreeBranch } from '@shared/worktree-names'
import type { StoreGet, StoreSet } from './kit'
import { moveHold, movesBeside } from '../worktree-move'
import { api, quietly, refusalOf, withOne, type WorktreeRetry } from './worktree-shared'

export function startMoveImpl(set: StoreSet, get: StoreGet, sessionId: SessionId): void {
  const session = get().sessions.find((x) => x.id === sessionId)
  if (!session || moveHold(get(), sessionId)) return
  get().startWorktreeName(session.projectId)
  set({ wtMove: { sessionId, carry: null } })
  countMoveImpl(set, get)
}

export function countMoveImpl(set: StoreSet, get: StoreGet): void {
  const sessionId = get().wtMove?.sessionId
  const session = get().sessions.find((x) => x.id === sessionId)
  if (!session) return
  void quietly(() => api().changedFileCount(session.projectId)).then((carry) =>
    set((s) => (s.wtMove && s.wtMove.sessionId === sessionId ? { wtMove: { ...s.wtMove, carry: carry ?? 0 } } : {}))
  )
}

export async function moveImpl(set: StoreSet, get: StoreGet, sessionId: SessionId, name: string): Promise<MoveToWorktreeResult> {
  const projectId = get().sessions.find((x) => x.id === sessionId)!.projectId
  const res: MoveToWorktreeResult = moveHold(get(), sessionId) ? { ok: false, reason: 'busy' } : await moving(set, get, { projectId, sessionId, name })
  if (!res.ok) {
    if (!get().sessions.some((x) => x.id === sessionId)) {
      set({ wtMaking: null, wtMove: null })
      return res
    }
    const retry: WorktreeRetry = { projectId, name, pick: null, error: refusalOf(res, moveHold(get(), sessionId)) }
    set((s) => ({
      wtMaking: null,
      ...(s.wtNaming ? {} : { wtNaming: projectId, wtRetry: retry }),
      ...(res.reason === 'shared' && s.wtMove ? { wtMove: { ...s.wtMove, sharedWith: res.by } } : {})
    }))
    return res
  }
  const { worktree, session } = res
  set((s) => ({
    wtMaking: null,
    wtMove: null,
    worktrees: { ...s.worktrees, [projectId]: withOne(s.worktrees[projectId], worktree) },
    sessions: s.sessions.map((x) => (x.id === session.id ? session : x)),
    branches: { ...s.branches, [session.id]: worktree.branch }
  }))
  get().putOnTop(projectId, worktree.path)
  get().loadChanges(session.id)
  return res
}

function moving(set: StoreSet, get: StoreGet, to: { projectId: ProjectId; sessionId: SessionId; name: string }): Promise<MoveToWorktreeResult> {
  const { projectId, sessionId, name } = to
  const move = get().wtMove
  const copy = move?.carry === 0 || movesBeside(get(), move ?? { sessionId, carry: null }).length > 0
  set({ wtNaming: null, wtRetry: null, wtMaking: { projectId, name, branch: worktreeBranch(null, name) } })
  return api().moveToWorktree(sessionId, name, copy)
}
