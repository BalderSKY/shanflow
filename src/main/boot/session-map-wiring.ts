// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { AgentEvent } from '@shared/protocol'
import type { SessionManager } from '../session/session-manager'
import { SessionMapService, type SessionMapServiceDeps } from '../session-map/session-map-service'
import { pushToSessionMapWindow, type SessionMapWindowRegistry } from '../windows/session-map-window'

export interface SessionMapWiringDeps extends Pick<SessionMapServiceDeps, 'store' | 'sessions' | 'chat'> {
  emit(event: AgentEvent): void
  readonly manager: Pick<SessionManager, 'connectSessionMap'>
  readonly toolWindows: SessionMapWindowRegistry
}

export function wireSessionMap({ store, sessions, chat, emit, manager, toolWindows }: SessionMapWiringDeps): { sessionMap: SessionMapService } {
  const emitAndPush = (e: AgentEvent): void => {
    emit(e)
    pushToSessionMapWindow(toolWindows, e)
  }
  const sessionMap = new SessionMapService({ store, sessions, chat, emit: emitAndPush })
  manager.connectSessionMap({
    get: (projectId) => sessionMap.shown(projectId),
    isOn: (projectId) => sessionMap.isOn(projectId),
    counts: (projectId) => sessionMap.counts(projectId),
    applyForAgent: (projectId, change) => sessionMap.applyForAgent(projectId, change)
  })
  return { sessionMap }
}
