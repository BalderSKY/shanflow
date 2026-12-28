// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { MessageKey } from '@shared/i18n'
import type { OpenTerminalFailure } from '../../../store/slices/terminal'

export const OPEN_NOTE: Record<OpenTerminalFailure, MessageKey> = {
  limit: 'files.terminal.note.limit',
  'no-pty': 'files.terminal.note.noPty',
  'spawn-failed': 'files.terminal.note.spawnFailed',
  'folder-missing': 'files.terminal.note.folderMissing',
  'session-not-found': 'files.terminal.note.notReady'
}
