// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { ownsWorktree, type Project, type SessionWorktree } from '@shared/protocol'
import { isMac, pathKey, spelledAs } from '../platform/path-key'
import type { Ports } from '../ports'
import type { PersistedWorktree } from '../store/worktrees-meta'

export type DiskWorktree = { path: string; branch: string | null; prunable?: true }
type SavedPorts = Pick<Ports, 'worktreeMetaStore'>

const savedByKey = (ports: SavedPorts, project: Project): Map<string, PersistedWorktree> =>
  new Map(ports.worktreeMetaStore.listWorktreeMeta(project.id).map((m) => [pathKey(m.path), m]))

export async function gitWorktrees(ports: SavedPorts & Pick<Ports, 'worktreeGit'>, project: Project): Promise<DiskWorktree[] | undefined> {
  const disk = await ports.worktreeGit.list(project.path).catch(() => undefined)
  const saved = savedByKey(ports, project)
  return disk?.map((w) => ({ ...w, path: saved.get(pathKey(w.path))?.path ?? spelledAs(w.path, project.path) }))
}

const madeHere = (meta: PersistedWorktree, { base, branch, createdBranch }: SessionWorktree): PersistedWorktree => {
  const { outside: _outside, ...rest } = meta
  return { ...rest, base, createdBranch, ...(createdBranch && { madeBranch: branch }) }
}

export function rejoinSessions(ports: SavedPorts & Pick<Ports, 'sessionStore'>, project: Project): boolean {
  if (!isMac()) return false
  const saved = savedByKey(ports, project)
  const apart = ports.sessionStore.listAllSessions().filter((s) => {
    const meta = s.projectId === project.id && s.worktree && saved.get(pathKey(s.worktree.path))
    return !!meta && meta.path !== s.worktree!.path
  })
  for (const s of apart) {
    const meta = saved.get(pathKey(s.worktree!.path))!
    if (meta.outside && ownsWorktree(s)) ports.worktreeMetaStore.upsertWorktreeMeta(madeHere(meta, s.worktree!))
    ports.sessionStore.upsertSession({ ...s, worktree: { ...s.worktree!, path: meta.path } })
  }
  return apart.length > 0
}
