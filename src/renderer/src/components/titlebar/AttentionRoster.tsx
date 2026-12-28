// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useEffect, useMemo, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { projectsForWorkspace, useStore } from '../../store'
import { shownStatuses } from '../../store/session-status'
import type { State } from '../../store/types'
import type { SessionStatus } from '@shared/protocol'
import { taskActiveSessions, withActiveTasks } from '../../store/task-active'
import { useAppPopover } from '../lib/overlay/useAppPopover'
import { sessionAsk } from '../lib/presence'
import { HistoryGlyph } from '../icons'
import { useNow } from '../lib/useNow'
import { trace } from '../lib/trace'
import { keyTip } from '../lib/chords'
import { anyLive, LiveMarks, NONE_LIVE, useLiveCounts, withLiveWords } from './live-counts'
import { recentRows, setRecentOpener, type RecentRow } from './recent-roster'
import { RecentList } from './RecentList'
import { openRevealed } from '../sidebar/revealSession'
import { usage } from '../../usage'
import { useT } from '../../i18n'

const log = trace('app')

export function AttentionRoster() {
  const { open, ref, close, setOpen } = useAppPopover()
  const [start, setStart] = useState<string | null>(null)
  const clearTurnNotices = useStore((s) => s.clearTurnNotices)
  const openCommandPalette = useStore((s) => s.openCommandPalette)

  const sessions = useStore((s) => s.sessions)
  const projects = useStore((s) => s.projects)
  const workspaceId = useStore((s) => s.activeWorkspaceId)
  const statuses = useStore((s) => shownStatuses(s))
  const active = useStore(taskActiveSessions)
  const localStatusAt = useStore((s) => s.localStatusAt)
  const unseen = useStore((s) => s.unseen)
  const offlineMap = useStore((s) => s.offline)
  const asks = useStore(useShallow((s) => rosterAsks(s)))
  const counts = useLiveCounts().get(workspaceId) ?? NONE_LIVE
  const recent = useMemo(() => {
    const rows: RecentRow[] = []
    const here = new Set(projectsForWorkspace(projects, workspaceId).map((p) => p.id))
    for (const sess of sessions) {
      if (sess.archived || !here.has(sess.projectId)) continue
      const status = withActiveTasks(statuses[sess.id] ?? sess.status, active[sess.id])
      const seen = unseen[sess.id] ?? false
      rows.push({
        id: sess.id,
        title: sess.title,
        status,
        unseen: seen,
        offline: offlineMap[sess.id] ?? false,
        since: localStatusAt[sess.id] ?? sess.lastActiveAt,
        ask: asks[sess.id]
      })
    }
    return recentRows(rows)
  }, [sessions, projects, workspaceId, statuses, active, localStatusAt, unseen, offlineMap, asks])

  const now = useNow(open)
  const t = useT()
  const any = recent.length > 0
  useEffect(() => {
    setRecentOpener(
      any
        ? (on) => {
            setStart(on)
            setOpen(true)
          }
        : null
    )
    return () => setRecentOpener(null)
  }, [any, setOpen])
  useEffect(() => {
    if (open) clearTurnNotices()
  }, [open, clearTurnNotices])

  if (!any) return null
  const name = withLiveWords(t('chrome.palette.group.recentSessions'), counts, t)

  const jump = (id: string) => {
    log('roster-jump', { sessionId: id })
    usage.count('recent.opened')
    close()
    openRevealed(id)
  }

  return (
    <div className="attn-roster" ref={ref}>
      <button
        className={`tb-btn roster-btn${counts.wait > 0 ? ' waiting' : ''}`}
        aria-haspopup="dialog"
        aria-label={name}
        data-tip={name}
        {...keyTip('goToSession')}
        onClick={() => {
          close()
          clearTurnNotices()
          openCommandPalette('sessions')
        }}
      >
        {anyLive(counts) ? <LiveMarks counts={counts} /> : <HistoryGlyph />}
      </button>
      {open && <RecentList rows={recent} now={now} onJump={jump} start={start} />}
    </div>
  )
}

const NO_ASKS: Record<string, string> = {}
let waiting: { from: Record<string, SessionStatus>; ids: string[] } | undefined

function rosterAsks(s: State): Record<string, string> {
  const statuses = shownStatuses(s)
  if (waiting?.from !== statuses) {
    waiting = { from: statuses, ids: Object.keys(statuses).filter((id) => statuses[id] === 'awaiting-permission') }
  }
  if (!waiting.ids.length) return NO_ASKS
  const asks: Record<string, string> = {}
  for (const id of waiting.ids) {
    const ask = sessionAsk('awaiting-permission', s.threads[id])
    if (ask) asks[id] = ask
  }
  return asks
}
