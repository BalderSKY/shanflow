// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { DEFAULT_KEEP_DAYS, type ConversationLimits } from '@shared/protocol'
import type { Slice } from './kit'
import { trace } from '../../components/lib/trace'

const log = trace('store')

const FOREVER_FROM_DAYS = 36_500

export const keepsForever = (days: number): boolean => days >= FOREVER_FROM_DAYS

export const userKeepDays = ({ user }: ConversationLimits): number => user ?? DEFAULT_KEEP_DAYS

export interface ConversationLimitsSlice {
  conversationLimits: ConversationLimits | null
  loadConversationLimits(): Promise<void>
  keepConversations(days: number | null): Promise<boolean>
}

export const createConversationLimitsSlice: Slice<ConversationLimitsSlice> = (set) => ({
  conversationLimits: null,

  loadConversationLimits: async () => {
    try {
      set({ conversationLimits: await window.api.getConversationLimits() })
    } catch (err) {
      log.warn('getConversationLimits-failed', { err: String(err) })
    }
  },

  keepConversations: async (days) => {
    try {
      set({ conversationLimits: await window.api.setConversationLimit(days) })
      return true
    } catch (err) {
      log.warn('setConversationLimit-failed', { err: String(err) })
      return false
    }
  }
})
