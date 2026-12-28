// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useMemo } from 'react'
import { useStore } from '../../store'
import { shownStatuses } from '../../store/session-status'
import { taskActiveSessions, withActiveTasks } from '../../store/task-active'
import { waitsOnYou } from '../lib/presence'
import type { T } from '../../i18n'

export interface LiveCounts {
  wait: number
  run: number
}

export const NONE_LIVE: LiveCounts = { wait: 0, run: 0 }

const MARKS = [
  { cls: 'wait', word: 'chrome.roster.waiting' },
  { cls: 'run', word: 'chrome.roster.running' }
] as const

export function useLiveCounts(): Map<string, LiveCounts> {
  const sessions = useStore((s) => s.sessions)
  const projects = useStore((s) => s.projects)
  const statuses = useStore(shownStatuses)
  const active = useStore(taskActiveSessions)
  return useMemo(() => {
    const workspaceOf = new Map(projects.map((p) => [p.id, p.workspaceId]))
    const counts = new Map<string, LiveCounts>()
    for (const sess of sessions) {
      const workspaceId = workspaceOf.get(sess.projectId)
      if (sess.archived || !workspaceId) continue
      const n = counts.get(workspaceId) ?? { ...NONE_LIVE }
      const status = withActiveTasks(statuses[sess.id] ?? sess.status, active[sess.id])
      if (waitsOnYou(status)) n.wait++
      else if (status === 'running') n.run++
      counts.set(workspaceId, n)
    }
    return counts
  }, [sessions, projects, statuses, active])
}

export const anyLive = (counts: LiveCounts): boolean => counts.wait + counts.run > 0

export const withLiveWords = (name: string, counts: LiveCounts, t: T): string =>
  [name, ...MARKS.filter((m) => counts[m.cls]).map((m) => t(m.word, { n: counts[m.cls] }))].join(' · ')

export function LiveMarks({ counts }: { counts: LiveCounts }) {
  return MARKS.filter((m) => counts[m.cls]).map((m) => (
    <span key={m.cls} className="rg">
      <span className={`s-dot ${m.cls}`} />
      {counts[m.cls]}
    </span>
  ))
}
