// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { join } from 'path'
import type { Ports } from '../ports'
import { BoardJsonStore } from './board-store'
import type { ProjectPathOf } from './project-folders'
import { SessionMapJsonStore } from './session-map-store'

export function projectToolStores(userData: string, projectPath: ProjectPathOf): Pick<Ports, 'boards' | 'sessionMaps'> {
  const boards = new BoardJsonStore(join(userData, 'boards'), projectPath)
  process.on('exit', () => boards.flush())
  return {
    boards,
    sessionMaps: new SessionMapJsonStore(join(userData, 'session-maps'), projectPath)
  }
}
