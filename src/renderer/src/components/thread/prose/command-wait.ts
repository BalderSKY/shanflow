// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useStore } from '../../../store'
import { isLiveBackgroundCommand } from '../../../tasks/stop-scope'
import { useNow } from '../../lib/useNow'
import { useThreadEngine, useThreadSession } from '../thread-engine'
import type { ThinkingLine } from '../units'

const QUIET_MS = 5_000

export function useCommandWait({ endedAt }: ThinkingLine): number {
  const sid = useThreadSession()
  const codex = useThreadEngine() === 'codex'
  const commands = useStore((s) => {
    const phase = s.runPhase[sid]
    if (!codex || endedAt === undefined || phase?.compacting || phase?.retrying) return 0
    return Object.values(s.tasks[sid] ?? {}).filter(isLiveBackgroundCommand).length
  })
  const now = useNow(commands > 0)
  return endedAt !== undefined && now - endedAt >= QUIET_MS ? commands : 0
}
