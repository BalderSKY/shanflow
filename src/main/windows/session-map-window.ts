// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { AgentEvent, SessionMapTarget, ToolScope } from '@shared/protocol'
import type { ToolWindowRegistry } from './tool-windows'

export type SessionMapWindowRegistry = Pick<ToolWindowRegistry, 'pushTo' | 'raise'>

const projectScope = (projectId: string): ToolScope => ({ kind: 'project', projectId, sessionId: '' })

export function pushToSessionMapWindow(registry: SessionMapWindowRegistry, e: AgentEvent): void {
  if (e.type !== 'sessionMap.changed') return
  const { projectId, map, call } = e
  registry.pushTo('sessionMap', projectScope(projectId), { tool: 'sessionMap', kind: 'changed', map, ...(call ? { call } : {}) })
}

export function openSessionMapInWindow(registry: SessionMapWindowRegistry, projectId: string, target: SessionMapTarget): boolean {
  const scope = projectScope(projectId)
  if (!registry.raise('sessionMap', scope, 'focus')) return false
  registry.pushTo('sessionMap', scope, { tool: 'sessionMap', kind: 'open', target })
  return true
}
