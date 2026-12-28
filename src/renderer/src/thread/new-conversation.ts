// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { ThreadItem } from '../store/thread-types'

export const isNewConversation = (it: ThreadItem): boolean => it.role === 'notice' && it.notice.kind === 'new-conversation'

export function forgetAbove(items: ThreadItem[]): ThreadItem[] {
  const line = items.findLastIndex(isNewConversation)
  if (line < 0) return items
  return items.map((it, i) => (i < line && it.role === 'user' ? { ...it, forgotten: true } : it))
}
