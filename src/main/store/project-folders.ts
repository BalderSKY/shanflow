// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync } from 'fs'
import { basename, join } from 'path'
import { atomicWriteSync } from '../platform/atomic-write'

const PROJECT_PATH_FILE = 'project-path'

function readProjectPath(folder: string): string | undefined {
  const file = join(folder, PROJECT_PATH_FILE)
  return existsSync(file) ? readFileSync(file, 'utf8') : undefined
}

export type ProjectPathOf = (projectId: string) => string | undefined

export class ProjectFolders {
  private readonly pathsWritten = new Map<string, string>()

  public constructor(
    private readonly root: string,
    private readonly projectPath: ProjectPathOf
  ) {}

  public folder(projectId: string): string {
    if (!projectId || basename(projectId) !== projectId) throw new Error(`Not a project id: ${projectId}`)
    return join(this.root, projectId)
  }

  public toRead(projectId: string): string {
    const folder = this.folder(projectId)
    if (!existsSync(folder)) this.adoptRemovedProjectFolder(projectId, folder)
    return folder
  }

  public toWrite(projectId: string): string {
    const folder = this.folder(projectId)
    mkdirSync(folder, { recursive: true })
    const path = this.projectPath(projectId)
    if (path === undefined || this.pathsWritten.get(projectId) === path) return folder
    if (readProjectPath(folder) !== path) atomicWriteSync(join(folder, PROJECT_PATH_FILE), path)
    this.pathsWritten.set(projectId, path)
    return folder
  }

  private adoptRemovedProjectFolder(projectId: string, folder: string): void {
    const path = this.projectPath(projectId)
    if (path === undefined || !existsSync(this.root)) return
    const removed = readdirSync(this.root).find((id) => readProjectPath(join(this.root, id)) === path)
    if (removed !== undefined) renameSync(join(this.root, removed), folder)
  }
}
