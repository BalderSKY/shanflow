// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { createRequire } from 'module'

const PTY_HELPER = 'conpty_console_list_agent'
const OWN_HELPER = `node-pty/lib/${PTY_HELPER}`

const loadModule = (id: string): unknown => createRequire(__filename)(id)

export function answerPtyHelper(
  argv: readonly string[],
  platform: NodeJS.Platform,
  exit: (code: number) => void,
  load: (id: string) => unknown = loadModule
): boolean {
  if (platform !== 'win32' || !argv.some((a) => a.includes(PTY_HELPER))) return false
  try {
    load(OWN_HELPER)
  } catch {
  }
  exit(0)
  return true
}
