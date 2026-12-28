// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { SessionMap, SessionMapOpened } from '@shared/protocol'

export interface StoredSessionMap extends Omit<SessionMap, 'undoSteps'>, Pick<SessionMapOpened, 'views'> {
  version: 1
}

export interface SessionMapStore {
  load(projectId: string): StoredSessionMap | undefined
  save(projectId: string, map: StoredSessionMap): void
}
