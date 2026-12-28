// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { capsOf, planAllowed } from './engines'
import type { AgentEngine, PermissionMode } from './protocol'

const offered = (engine: AgentEngine, mode: PermissionMode): boolean => capsOf(engine).modes.includes(mode)

const askMode = (engine: AgentEngine): PermissionMode => (offered(engine, 'default') ? 'default' : 'acceptEdits')

export const runMode = (engine: AgentEngine, mode: PermissionMode): PermissionMode => (mode === 'plan' && !planAllowed(engine) ? 'default' : mode)

export const startMode = (engine: AgentEngine, mode: PermissionMode): PermissionMode => (offered(engine, mode) ? mode : askMode(engine))

export function modeOnto(from: AgentEngine, to: AgentEngine, mode: PermissionMode): PermissionMode {
  if (from === to) return mode
  return mode === askMode(from) ? askMode(to) : startMode(to, runMode(from, mode))
}

export interface EngineMode {
  engine: AgentEngine
  mode: PermissionMode
}

export function switchedMode(first: EngineMode, now: EngineMode, to: AgentEngine): PermissionMode {
  const from = now.mode === modeOnto(first.engine, now.engine, first.mode) ? first : now
  return modeOnto(from.engine, to, from.mode)
}

export function agentMode(engine: AgentEngine, picked: PermissionMode, saved: PermissionMode | undefined): PermissionMode {
  const wanted = runMode(engine, picked)
  return saved && !offered(engine, wanted) && !offered(engine, saved) ? saved : startMode(engine, wanted)
}

export const modeRetired = (engine: AgentEngine, mode: PermissionMode): boolean => !offered(engine, runMode(engine, mode))

export type ModeName = PermissionMode | 'askEdits'

export function modeName(engine: AgentEngine, mode: PermissionMode): ModeName {
  const shown = runMode(engine, mode)
  if (shown === askMode(engine)) return 'default'
  return shown === 'default' ? 'askEdits' : shown
}
