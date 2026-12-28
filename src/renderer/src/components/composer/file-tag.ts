// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { sessionRoot } from '@shared/protocol'
import { useStore } from '../../store'
import type { State } from '../../store/types'
import { resolveViewerPath } from '../lib/viewerPath'
import type { NewSessionCtx } from './useComposer'

export function newSessionRoot(s: State, { projectId, isolation }: NewSessionCtx): string | undefined {
  const place = s.newPlace
  const listed =
    place?.kind === 'worktree' && place.projectId === projectId && s.worktrees[projectId]?.find((w) => w.path === place.path)
  if (listed) return listed.path
  return isolation?.adoptPath ?? s.projects.find((p) => p.id === projectId)?.path
}

export function fileTagPath(tag: HTMLElement, newSession?: NewSessionCtx): string {
  const s = useStore.getState()
  const session = s.sessions.find((x) => x.id === s.activeId)
  const root = newSession ? newSessionRoot(s, newSession) : session && sessionRoot(session)
  return resolveViewerPath(tag.dataset.root ?? root, tag.dataset.path!)
}
