// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { mkdirSync, readdirSync, rmSync } from 'node:fs'
import { readdir, readFile, rm } from 'node:fs/promises'
import { basename, join } from 'node:path'
import type { DraftSave } from '@shared/protocol'
import type { DraftStore, StoredDraft } from '../ports'
import { stageAtomicWrite } from '../platform/atomic-write'
import { logger } from '../platform/logger'
import { fileSafe } from './queue-store'

const log = logger('draft-store')

const DRAFT_FILE = 'draft.json'
const PART = '.part'

const codeOf = (e: unknown): string => (e as NodeJS.ErrnoException).code ?? (e as Error).name

export class DraftFileStore implements DraftStore {
  private last: Promise<void> = Promise.resolve()
  private unfinished = 0
  private readonly forgets = new Map<string, number>()

  public constructor(private readonly root: string) {}

  public async load(): Promise<StoredDraft[]> {
    await this.last
    const names = await readdir(this.root).catch(() => [])
    return (await Promise.all(names.map((name) => this.read(join(this.root, name))))).flat()
  }

  public save(key: string, draft: DraftSave): Promise<void> {
    const forgets = this.forgets.get(key)
    return this.next(() => this.write(key, draft, () => this.forgets.get(key) === forgets))
  }

  public forget(key: string): void {
    const dir = this.dir(key)
    this.forgets.set(key, (this.forgets.get(key) ?? 0) + 1)
    void this.next(() => rm(dir, { recursive: true, force: true })).catch(() => undefined)
    rmSync(join(dir, DRAFT_FILE), { force: true })
  }

  public saving(): Promise<void> | undefined {
    return this.unfinished > 0 ? this.last : undefined
  }

  private next(work: () => Promise<void>): Promise<void> {
    this.unfinished++
    const done = this.last.then(work).finally(() => this.unfinished--)
    this.last = done.catch((e: unknown) => log.warn(`write failed: ${codeOf(e)}`))
    return done
  }

  private async write(key: string, { body, parts, keep, files }: DraftSave, wanted: () => boolean): Promise<void> {
    if (!wanted()) return
    const dir = this.dir(key)
    mkdirSync(dir, { recursive: true })
    const texts = Object.entries(parts).map(([id, text]) => [partFile(id), text] as const)
    for (const [name, text] of [...texts, [DRAFT_FILE, JSON.stringify({ key, body, files })] as const]) {
      const staged = await stageAtomicWrite(join(dir, name), text)
      if (!wanted()) return staged.discard()
      staged.commit()
    }
    const kept = new Set([DRAFT_FILE, ...keep.map(partFile)])
    for (const name of readdirSync(dir)) if (!kept.has(name)) rmSync(join(dir, name), { force: true })
  }

  private async read(dir: string): Promise<StoredDraft[]> {
    try {
      const { key, body, files } = JSON.parse(await readFile(join(dir, DRAFT_FILE), 'utf8')) as Omit<StoredDraft, 'parts'>
      const names = (await readdir(dir)).filter((name) => name.endsWith(PART))
      const parts = await Promise.all(names.map(async (name) => [basename(name, PART), await readFile(join(dir, name), 'utf8')] as const))
      return [{ key, body, files: [...files], parts: Object.fromEntries(parts) }]
    } catch (e) {
      log.warn(`${basename(dir)}: unreadable: ${codeOf(e)}`)
      return []
    }
  }

  private dir(key: string): string {
    return join(this.root, fileSafe(key))
  }
}

const partFile = (id: string): string => fileSafe(id) + PART
