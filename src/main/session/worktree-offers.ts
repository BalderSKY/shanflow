// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { basename, join } from 'path'
import { ownsWorktree, type Project, type WorktreeEntry } from '@shared/protocol'
import { isWithinPath } from '../platform/path-key'
import type { Ports } from '../ports'
import { gitWorktrees } from './worktree-spelling'

export const WORKTREES_DIR = join('.claude', 'worktrees')

export async function offeredWorktrees(
  ports: Pick<Ports, 'sessionStore' | 'worktreeMetaStore' | 'worktreeGit'>,
  project: Project
): Promise<WorktreeEntry[]> {
  const prefix = join(project.path, WORKTREES_DIR)
  const sessions = ports.sessionStore.listAllSessions()
  const result: WorktreeEntry[] = []
  for (const w of (await gitWorktrees(ports, project)) ?? []) {
    if (!isWithinPath(w.path, prefix)) continue
    const meta = ports.worktreeMetaStore.getWorktreeMeta(w.path)
    if (meta?.agentEntered || meta?.nested) continue
    const bound = sessions.find((s) => ownsWorktree(s) && s.worktree?.path === w.path)
    result.push({
      path: w.path,
      name: meta?.name ?? basename(w.path),
      branch: w.branch ?? meta?.branch ?? '',
      base: meta?.base ?? 'main',
      createdBranch: meta?.createdBranch ?? false,
      ...(bound ? { sessionId: bound.id, sessionTitle: bound.title } : {}),
      ...(bound ? {} : meta?.keptAt ? { keptAt: meta.keptAt } : {})
    })
  }
  return result
}
