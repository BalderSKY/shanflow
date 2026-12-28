// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { TaskEndStatus } from '@shared/protocol'

export interface CommandEnd {
  taskId: string
  command: string
  status: Exclude<TaskEndStatus, 'stopped'>
  exitCode: number | null
  output: string
  durationMs: number
}

export type CommandsEnded = (ends: CommandEnd[] | Promise<CommandEnd[]>) => void
