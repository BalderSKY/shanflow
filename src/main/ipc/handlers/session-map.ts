// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { SessionMapApi } from '@shared/protocol'
import { openSessionMapInWindow } from '../../windows/session-map-window'
import type { HandlerContext, HandlersFor } from '../handler-context'

export function sessionMapHandlers({ sessionMap, toolWindows }: HandlerContext): HandlersFor<keyof SessionMapApi> {
  return {
    sessionMapOpen: (projectId) => sessionMap.open(projectId),
    sessionMapCounts: (projectId) => sessionMap.counts(projectId),
    sessionMapApply: (projectId, commands) => sessionMap.apply(projectId, commands),
    sessionMapUndo: (projectId) => sessionMap.undo(projectId),
    sessionMapMessages: (projectId, a, b) => sessionMap.messages(projectId, a, b),
    sessionMapSaveView: (projectId, placement, view) => sessionMap.saveView(projectId, placement, view),
    openSessionMapInWindow: (projectId, target) => openSessionMapInWindow(toolWindows, projectId, target)
  }
}
