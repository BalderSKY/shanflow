// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { basename } from 'path'
import { atomicWriteSync, stageAtomicWrite } from '../platform/atomic-write'
import { logger } from '../platform/logger'

const RETRY_MS = 5_000
const RETRY_LATER_MS = 30_000
const slog = logger('store')

export class BackgroundFile {
  private version = 0
  private savedVersion = 0
  private writing = false
  private failing = false
  private timer: ReturnType<typeof setTimeout> | undefined

  public constructor(
    private readonly path: string,
    private readonly content: () => string,
    private readonly delayMs: number
  ) {}

  public changed(): void {
    this.version++
    this.schedule()
  }

  public flush(): void {
    clearTimeout(this.timer)
    this.timer = undefined
    if (this.version === this.savedVersion) return
    const version = this.version
    try {
      atomicWriteSync(this.path, this.content())
      this.saved(version)
    } catch (err) {
      this.failed(err)
    }
  }

  private schedule(): void {
    this.timer ??= setTimeout(() => void this.write(), this.delayMs)
  }

  private async write(): Promise<void> {
    this.timer = undefined
    if (this.writing || this.version === this.savedVersion) return
    this.writing = true
    const version = this.version
    try {
      const staged = await stageAtomicWrite(this.path, this.content())
      if (this.savedVersion >= version) staged.discard()
      else {
        staged.commit()
        this.saved(version)
      }
    } catch (err) {
      this.failed(err)
    } finally {
      this.writing = false
    }
    if (this.version !== this.savedVersion) this.schedule()
  }

  private saved(version: number): void {
    this.savedVersion = Math.max(this.savedVersion, version)
    if (this.failing) slog.info(`${basename(this.path)} saved again`)
    this.failing = false
  }

  private failed(err: unknown): void {
    if (!this.failing) slog.error(`${basename(this.path)} not saved; retrying`, err)
    clearTimeout(this.timer)
    this.timer = setTimeout(() => this.flush(), this.failing ? RETRY_LATER_MS : RETRY_MS)
    this.timer.unref?.()
    this.failing = true
  }
}
