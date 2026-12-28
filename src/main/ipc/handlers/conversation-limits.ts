// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { shell } from 'electron'
import type { HandlerContext, HandlersFor } from '../handler-context'
import { openUnlessRunnable } from './os'

export function conversationLimitHandlers({
  conversationLimits
}: HandlerContext): HandlersFor<'getConversationLimits' | 'setConversationLimit' | 'openProjectLimitFile'> {
  return {
    getConversationLimits: () => conversationLimits.read(),
    setConversationLimit: (days: number | null) => {
      conversationLimits.save(days)
      return conversationLimits.read()
    },
    openProjectLimitFile: async (projectId: string) => {
      const file = await conversationLimits.fileOf(projectId)
      if (file) await openUnlessRunnable(file, () => shell.openPath(file))
    }
  }
}
