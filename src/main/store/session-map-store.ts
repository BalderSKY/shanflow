// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { join } from 'path'
import type { SessionMapStore, StoredSessionMap } from '../ports/session-map-store'
import { atomicWriteSync, keepCorruptFileAside, loadJsonFileSync } from '../platform/atomic-write'
import { ProjectFolders, type ProjectPathOf } from './project-folders'

const FILE = 'map.json'

function isSessionMap(value: unknown): value is StoredSessionMap {
  if (typeof value !== 'object' || value === null) return false
  const { version, boxes, guidelines, views } = value as Partial<StoredSessionMap>
  return version === 1 && Array.isArray(boxes) && Array.isArray(guidelines) && typeof views === 'object'
}

export class SessionMapJsonStore implements SessionMapStore {
  private readonly folders: ProjectFolders

  public constructor(root: string, projectPath: ProjectPathOf = () => undefined) {
    this.folders = new ProjectFolders(root, projectPath)
  }

  public load(projectId: string): StoredSessionMap | undefined {
    const file = join(this.folders.toRead(projectId), FILE)
    const loaded = loadJsonFileSync<unknown>(file)
    if (!loaded.present) return undefined
    if (isSessionMap(loaded.value)) return loaded.value
    keepCorruptFileAside(file)
    return undefined
  }

  public save(projectId: string, map: StoredSessionMap): void {
    atomicWriteSync(join(this.folders.toWrite(projectId), FILE), JSON.stringify(map))
  }
}
