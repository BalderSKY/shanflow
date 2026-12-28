// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useEffect, useState } from 'react'
import { useStore } from '../../store'
import type { HistoryGap } from '../../store/thread-reconcile'
import { trace } from '../lib/trace'
import { getT, useT } from '../../i18n'
import { GoneConversation } from './GoneConversation'
import { useSessionEngine } from './thread-engine'

const log = trace('thread')

const fmtMb = (bytes: number): string => `${(bytes / (1024 * 1024)).toFixed(1)} MB`

const gapSize = (gap: HistoryGap): string =>
  gap.bytes > 0 ? fmtMb(gap.bytes) : getT()('thread.history.items', { count: gap.items })

export function HistoryNotices({ sessionId }: { sessionId: string }) {
  const t = useT()
  const historyState = useStore((s) => s.historyState[sessionId])
  const claude = useSessionEngine(sessionId) === 'claude'
  const talking = useStore((s) => !!s.threads[sessionId]?.some((it) => it.role === 'user' || it.role === 'assistant'))
  const historyError = historyState === 'error'
  const historyGap = useStore((s) => s.historyGap[sessionId])
  const loadedAll = useStore((s) => !!s.historyAll[sessionId])
  const [loadingGap, setLoadingGap] = useState(false)

  useEffect(() => {
    if (historyError) log.error('history-error', { sessionId })
  }, [historyError, sessionId])

  const loadAll = async (): Promise<void> => {
    log('load-full-history', { sessionId, ...historyGap })
    setLoadingGap(true)
    try {
      await useStore.getState().loadFullHistory(sessionId)
    } finally {
      setLoadingGap(false)
    }
  }

  return (
    <>
      {historyError && (
        <div className="history-error">
          <span>{t('thread.history.error')}</span>
          <button
            onClick={() => {
              log('history-retry', { sessionId })
              void useStore.getState().retryHistory(sessionId)
            }}
          >
            {t('common.retry')}
          </button>
        </div>
      )}
      {(historyState === 'gone' || (historyState === 'missing' && claude)) && !talking && <GoneConversation claude={claude} />}
      {historyState === 'missing' && !claude && (
        <div className="history-gap">
          <span>{t('thread.history.missing')}</span>
        </div>
      )}
      {historyGap && (
        <div className="history-gap">
          <span>{t('thread.history.gap', { size: gapSize(historyGap) })}</span>
          {(loadingGap || !loadedAll) && (
            <button onClick={() => void loadAll()} disabled={loadingGap}>
              {t(loadingGap ? 'common.loading' : 'thread.history.loadAll')}
            </button>
          )}
        </div>
      )}
    </>
  )
}
