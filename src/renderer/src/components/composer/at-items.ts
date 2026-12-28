// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useStore } from '../../store'
import { newSessionRoot } from './file-tag'
import type { AtItem } from './MenuPopover'
import { mergeFileRefs, rankFileRefs } from './mention'
import type { NewSessionCtx } from './useComposer'

export async function loadAtItems(q: string, newSession: NewSessionCtx | undefined, sessionId: string): Promise<{ items: AtItem[]; capped: boolean }> {
  const s = useStore.getState()
  const files = newSession
    ? await window.api.listProjectFiles(newSession.projectId, q, s.newDirs, newSessionRoot(s, newSession))
    : await window.api.listFiles(sessionId, q)
  const ranked = (kind: 'file' | 'folder') =>
    rankFileRefs(
      files
        .filter((r) => (kind === 'folder' ? r.path.endsWith('/') : !r.path.endsWith('/')))
        .map((r) => ({ type: kind, path: r.path, ...(r.ignored ? { ignored: true } : {}), ...(r.root ? { root: r.root } : {}) })),
      q
    )
  return { items: mergeFileRefs(ranked('file'), ranked('folder'), q), capped: files.length >= 50 }
}
