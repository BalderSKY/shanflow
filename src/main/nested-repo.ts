// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { existsSync, type Dirent } from 'node:fs'
import { readdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'

const MAX_FOLDERS = 5000
const AT_ONCE = 8
const TIME_LIMIT_MS = 1500
const BARE_REPO = ['HEAD', 'objects', 'refs']

export type HoldsRepo = (folder: string) => boolean

async function entriesOf(folder: string): Promise<Dirent[] | undefined> {
  try {
    return await readdir(folder, { withFileTypes: true })
  } catch (err) {
    return (err as NodeJS.ErrnoException).code === 'ENOTDIR' ? [] : undefined
  }
}

function isRepo(entries: Dirent[]): boolean {
  const names = new Set(entries.map((e) => e.name))
  return names.has('.git') || BARE_REPO.every((name) => names.has(name))
}

async function foldersIn(folder: string): Promise<string[] | undefined> {
  const entries = await entriesOf(folder)
  if (!entries || isRepo(entries)) return undefined
  return entries.filter((e) => e.isDirectory()).map((e) => join(folder, e.name))
}

async function mayHoldRepo(path: string, over: AbortSignal): Promise<boolean> {
  const folders = [path]
  for (let done = 0; done < folders.length; ) {
    if (over.aborted) return true
    const read = await Promise.all(folders.slice(done, done + AT_ONCE).map(foldersIn))
    done += read.length
    if (read.includes(undefined)) return true
    const below = read.flatMap((found) => found!)
    if (folders.length + below.length > MAX_FOLDERS) return true
    folders.push(...below)
  }
  return false
}

export class RepoCheck {
  private readonly wanted = new Set<string>()
  private readonly found = new Map<string, boolean>()
  private isDone = false

  public readonly holdsRepo: HoldsRepo = (folder) => {
    if (this.isDone) return this.found.get(folder) ?? true
    this.wanted.add(folder)
    return false
  }

  public get waits(): boolean {
    return !this.isDone && this.wanted.size > 0
  }

  public async read(signal: AbortSignal): Promise<void> {
    const over = new AbortController()
    const finish = (): void => over.abort()
    const ended = new Promise<void>((resolve) => over.signal.addEventListener('abort', () => resolve(), { once: true }))
    const timer = setTimeout(finish, TIME_LIMIT_MS)
    signal.addEventListener('abort', finish, { once: true })
    if (signal.aborted) finish()
    await Promise.race([this.readAll(over.signal), ended])
    clearTimeout(timer)
    signal.removeEventListener('abort', finish)
    this.isDone = true
    finish()
  }

  private async readAll(over: AbortSignal): Promise<void> {
    for (const folder of this.wanted) this.found.set(folder, await mayHoldRepo(folder, over))
  }
}

export function isInsideAnotherRepo(path: string, root: string): boolean {
  for (let folder = dirname(path); folder.length >= root.length; folder = dirname(folder))
    if (BARE_REPO.every((name) => existsSync(join(folder, name))) || (folder !== root && existsSync(join(folder, '.git')))) return true
  return false
}
