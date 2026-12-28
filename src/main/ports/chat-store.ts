// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { MessageEntry, ParsedMessage } from '../store/chat-store'
import type { PairFilter, SentMessage } from '../store/sent-messages'

export interface ChatStore {
  appendMessage(fromId: string, toId: string, entry: MessageEntry): void
  readMessages(a: string, b: string): ParsedMessage[]
  listPeers(sessionId: string): string[]
  readLatestMessage?(a: string, b: string): ParsedMessage | null
  eachSentSince(since: number, between: PairFilter, visit: (message: SentMessage) => void): Promise<void>
  deleteConversations(sessionId: string): void
}
