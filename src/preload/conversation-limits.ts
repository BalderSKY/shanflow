// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { BridgeFn, ConversationLimitsApi } from '@shared/protocol'
import { command } from './command'

export const conversationLimitCommands: { [K in keyof ConversationLimitsApi]: BridgeFn<K> } = {
  getConversationLimits: command('getConversationLimits'),
  setConversationLimit: command('setConversationLimit'),
  openProjectLimitFile: command('openProjectLimitFile')
}
