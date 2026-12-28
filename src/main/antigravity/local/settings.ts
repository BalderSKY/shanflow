// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export interface AgySettings {
  modelProvider?: unknown
  gcp?: { project?: unknown }
  toolPermission?: unknown
  enableTerminalSandbox?: unknown
}

export function agySettings(dataDir: string): AgySettings {
  try {
    return (JSON.parse(readFileSync(join(dataDir, 'settings.json'), 'utf8')) as AgySettings | null) ?? {}
  } catch {
    return {}
  }
}

export function runsCommandsUnasked(dataDir: string): boolean {
  const { toolPermission, enableTerminalSandbox } = agySettings(dataDir)
  return toolPermission === 'always-proceed' || (toolPermission === 'proceed-in-sandbox' && enableTerminalSandbox === true)
}
