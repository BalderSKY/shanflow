// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { SessionMapCount, SessionMapMessage } from '@shared/protocol'
import type { BoxOf } from '@shared/session-map/map-family'
import type { ChatStore } from '../ports/chat-store'

type SentMessages = Pick<ChatStore, 'eachSentSince'>

export async function countSessionMessages(chat: SentMessages, boxOf: BoxOf, since: number): Promise<SessionMapCount[]> {
  const counts = new Map<string, SessionMapCount>()
  const between = (a: string, b: string): boolean => boxOf.has(a) && boxOf.has(b) && boxOf.get(a) !== boxOf.get(b)
  await chat.eachSentSince(since, between, (message) => {
    const [from, to] = [boxOf.get(message.from)!, boxOf.get(message.to)!]
    const count = counts.get(`${from} ${to}`) ?? { from, to, messages: 0 }
    counts.set(`${from} ${to}`, { ...count, messages: count.messages + 1 })
  })
  return [...counts.values()].sort((a, b) => b.messages - a.messages)
}

export async function readPairMessages(chat: SentMessages, boxOf: BoxOf, since: number, pair: readonly [string, string]): Promise<SessionMapMessage[]> {
  const [first, second] = pair
  const between = (a: string, b: string): boolean =>
    (boxOf.get(a) === first && boxOf.get(b) === second) || (boxOf.get(a) === second && boxOf.get(b) === first)
  const messages: SessionMapMessage[] = []
  await chat.eachSentSince(since, between, ({ from, fromTitle, at, text, title }) => {
    messages.push({ fromId: from, fromTitle, at, text, ...(title ? { title } : {}) })
  })
  return messages.sort((a, b) => a.at.localeCompare(b.at))
}
