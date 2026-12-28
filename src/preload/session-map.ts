// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { BridgeFn, SessionMapApi } from '@shared/protocol'
import { command } from './command'

export const sessionMapCommands: { [K in keyof SessionMapApi]: BridgeFn<K> } = {
  sessionMapOpen: command('sessionMapOpen'),
  sessionMapCounts: command('sessionMapCounts'),
  sessionMapApply: command('sessionMapApply'),
  sessionMapUndo: command('sessionMapUndo'),
  sessionMapMessages: command('sessionMapMessages'),
  sessionMapSaveView: command('sessionMapSaveView'),
  openSessionMapInWindow: command('openSessionMapInWindow')
}
