// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { basename } from 'path'
import type { Project } from '@shared/protocol'
import type { Ports } from '../ports'
import { pathKey, samePath } from '../platform/path-key'
import { madeByApp, type PersistedWorktree } from '../store/worktrees-meta'
import { gitWorktrees, type DiskWorktree } from './worktree-spelling'

type SyncPorts = Pick<Ports, 'worktreeMetaStore' | 'worktreeGit' | 'changes' | 'folders'>

async function onDisk(ports: SyncPorts, project: Project): Promise<{ linked: DiskWorktree[]; outside: DiskWorktree[] } | undefined> {
  const disk = await gitWorktrees(ports, project)
  if (!disk) return undefined
  const [main, ...linked] = disk
  return { linked, outside: main && samePath(main.path, project.path) ? linked.filter((w) => !w.prunable) : [] }
}

async function hide(ports: SyncPorts, meta: PersistedWorktree): Promise<void> {
  if (meta.missing) return
  await ports.folders?.worktreeRemoved(meta.projectId, meta.path, true)
  ports.worktreeMetaStore.upsertWorktreeMeta({ ...meta, missing: true })
}

function refresh(metas: SyncPorts['worktreeMetaStore'], { missing, ...meta }: PersistedWorktree, now: string | null): boolean {
  const branch = now ?? meta.branch
  const createdBranch = now ? madeByApp(meta, now) : meta.createdBranch
  if (missing || branch !== meta.branch || createdBranch !== meta.createdBranch) metas.upsertWorktreeMeta({ ...meta, branch, createdBranch })
  return !!missing
}

export async function reconcileWithGit(ports: SyncPorts, project: Project): Promise<boolean | undefined> {
  const disk = await onDisk(ports, project)
  if (!disk) return undefined
  const metas = ports.worktreeMetaStore
  const known = new Map(disk.linked.map((w) => [pathKey(w.path), w]))
  let back = false
  for (const meta of metas.listWorktreeMeta(project.id)) {
    const found = known.get(pathKey(meta.path))
    if (!found) await ports.folders?.worktreeRemoved(project.id, meta.path)
    if (found?.path !== meta.path) metas.deleteWorktreeMeta(meta.path)
    else if (found.prunable) await hide(ports, meta)
    else back = refresh(metas, meta, found.branch) || back
  }
  const joined = disk.outside.filter((w) => !metas.getWorktreeMeta(w.path))
  if (!joined.length) return back
  const base = (await ports.changes.gitBranch(project.path).catch(() => null)) ?? ''
  for (const w of joined) {
    metas.upsertWorktreeMeta({
      projectId: project.id,
      path: w.path,
      name: basename(w.path),
      branch: w.branch ?? '',
      base,
      createdBranch: false,
      createdAt: Date.now(),
      outside: true
    })
  }
  return true
}
