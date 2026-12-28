// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { OpenTerminalResult } from '@shared/protocol'
import { logger } from '../platform/logger'

const log = logger('terminal')

export class FolderMissingError extends Error {
  public constructor(cwd: string) {
    super(`the folder is missing: ${cwd}`)
  }
}

export function startFailed(program: string, cwd: string, e: unknown): OpenTerminalResult {
  log.error(`${program} failed to start in ${cwd}: ${e instanceof Error ? e.message : e}`)
  return { unavailable: true, reason: e instanceof FolderMissingError ? 'folder-missing' : 'spawn-failed' }
}
