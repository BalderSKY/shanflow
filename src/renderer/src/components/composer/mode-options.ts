// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { AgentEngine, PermissionMode } from '@shared/protocol'
import { capsOf } from '@shared/engines'
import { modeRetired, runMode, type EngineMode } from '@shared/modes'
import { MODE_ORDER, modeLineKey, modeNameKey, modeWord } from '@shared/session-words'
import type { T } from '../../i18n'
import { withText } from '../../i18n/lazy'

export interface ModeMarker {
  label: string
  tip: string
}

export interface ModeOption {
  value: PermissionMode
  label: string
  short: string
  desc: string
  danger?: boolean
  marker?: ModeMarker
}

const UNSANDBOXED: ModeMarker = withText({}, { label: 'composer.mode.unsandboxed.label', tip: 'composer.mode.unsandboxed.tip' })

function modeOption(engine: AgentEngine, value: PermissionMode): ModeOption {
  const risk = value === 'bypass' ? { danger: true, ...(engine === 'codex' ? { marker: UNSANDBOXED } : {}) } : {}
  return withText(
    { value, ...risk },
    { label: modeNameKey(engine, value, 'label'), short: modeNameKey(engine, value, 'short'), desc: modeLineKey(engine, value) }
  )
}

const optionsOf = (engine: AgentEngine): ModeOption[] => MODE_ORDER.filter((m) => capsOf(engine).modes.includes(m)).map((m) => modeOption(engine, m))

const ENGINE_MODES: Record<AgentEngine, ModeOption[]> = { claude: optionsOf('claude'), codex: optionsOf('codex'), antigravity: optionsOf('antigravity') }

export const modesFor = (engine: AgentEngine): ModeOption[] => ENGINE_MODES[engine]

export const currentMode = (engine: AgentEngine, mode: PermissionMode): ModeOption => modeOption(engine, runMode(engine, mode))

export const noWayBack = (t: T, engine: AgentEngine, mode: PermissionMode): string | undefined =>
  modeRetired(engine, mode) ? t('composer.mode.noWayBack', { mode: modeWord(t, mode, engine) }) : undefined

export function modePicks(t: T, engine: AgentEngine, came: EngineMode): { value: PermissionMode; label: string }[] {
  const kept = came.engine === engine ? runMode(engine, came.mode) : undefined
  return MODE_ORDER.filter((m) => m === kept || capsOf(engine).modes.includes(m)).map((value) => ({ value, label: modeWord(t, value, engine) }))
}

export function appliesNextTurn(engine: AgentEngine, from: PermissionMode, to: PermissionMode): boolean {
  return from !== to && !capsOf(engine).liveMode
}

export const NEXT_TURN: ModeMarker = withText({}, { label: 'composer.mode.nextTurn.label', tip: 'composer.mode.nextTurn.tip' })
