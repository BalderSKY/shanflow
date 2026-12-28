// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { ENGINE_IDS, sessionEngine } from '@shared/engines'
import type { AgentEngine, Session, ThinkingMode } from '@shared/protocol'
import type { AgentAsk } from '../cross-agent/agent-spec'

const EFFORTS: Record<string, ThinkingMode> = { low: 'low', medium: 'medium', high: 'high', extra: 'extra' }

export function askOf(session: Session, prompt: string, opts: Record<string, unknown>): AgentAsk {
  const engine = opts.engine === undefined ? sessionEngine(session) : (opts.engine as AgentEngine)
  if (!ENGINE_IDS.includes(engine)) throw new Error(`Unknown engine "${String(opts.engine)}": use "claude", "codex" or "antigravity".`)
  const effort = opts.effort === undefined ? undefined : EFFORTS[String(opts.effort)]
  if (opts.effort !== undefined && !effort) throw new Error(`Unknown effort "${String(opts.effort)}": use "low", "medium", "high" or "extra".`)
  const model = typeof opts.model === 'string' ? opts.model : undefined
  return { engine, prompt, model, effort, writes: opts.writes === true, worktree: opts.worktree === true }
}
