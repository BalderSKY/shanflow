// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useEffect, useRef, useState } from 'react'
import { useStore } from '../../store'
import type { TurnNotice } from '../../store/slices/turn-notices'
import { StatusGlyph } from '../lib/StatusGlyph'
import { FactDot } from '../lib/FactDot'
import { Close } from '../icons'
import { trace } from '../lib/trace'
import { useT } from '../../i18n'

const log = trace('attention')

const STAY_MS = 6000
const AGAIN_MS = 4000
const OUT_MS = 160

export function TurnNotices() {
  const notices = useStore((s) => s.turnNotices)
  const activeId = useStore((s) => s.activeId)
  const inSession = useStore((s) => s.view === 'session')
  const dropTurnNotice = useStore((s) => s.dropTurnNotice)
  const [pointed, setPointed] = useState<string | null>(null)
  const held = notices.some((n) => cardKey(n) === pointed)

  useEffect(() => {
    if (inSession && activeId) dropTurnNotice(activeId)
  }, [inSession, activeId, dropTurnNotice])

  return (
    <div className="turn-notices" role="status" aria-live="polite" onMouseLeave={() => setPointed(null)}>
      {notices.map((n) => (
        <NoticeCard key={cardKey(n)} notice={n} held={held} onPoint={() => setPointed(cardKey(n))} />
      ))}
    </div>
  )
}

const cardKey = (n: TurnNotice): string => `${n.sessionId}:${n.at}`

function NoticeCard({ notice, held, onPoint }: { notice: TurnNotice; held: boolean; onPoint: () => void }) {
  const t = useT()
  const title = useStore((s) => s.sessions.find((x) => x.id === notice.sessionId)?.title) ?? t('chrome.notice.aSession')
  const openSession = useStore((s) => s.openSession)
  const dropTurnNotice = useStore((s) => s.dropTurnNotice)
  const [out, setOut] = useState(false)
  const waited = useRef(false)

  useEffect(() => {
    if (held || out) return
    const timer = setTimeout(() => setOut(true), waited.current ? AGAIN_MS : STAY_MS)
    return () => {
      clearTimeout(timer)
      waited.current = true
    }
  }, [held, out])

  useEffect(() => {
    if (!out) return
    const timer = setTimeout(() => dropTurnNotice(notice.sessionId), OUT_MS)
    return () => clearTimeout(timer)
  }, [out, notice.sessionId, dropTurnNotice])

  return (
    <div className={`tf-note${out ? ' out' : ''}`} onMouseOver={onPoint}>
      <button
        type="button"
        className="tf-note-open"
        aria-label={t(notice.failed ? 'chrome.notice.failedOpen' : 'chrome.notice.finishedOpen', { title })}
        onClick={() => {
          log('turn-notice-open', { sid: notice.sessionId })
          void openSession(notice.sessionId)
        }}
      >
        <StatusGlyph glyph={notice.failed ? 'error' : 'done'} />
        <span className="tf-note-body">
          <b>{title}</b>
          <span className="tf-note-text">
            {notice.failed ? (
              <>
                <em>{t('chrome.notice.failed')}</em>
                {notice.text && (
                  <>
                    <FactDot />
                    {notice.text}
                  </>
                )}
              </>
            ) : (
              notice.text || t('chrome.recent.finished')
            )}
          </span>
        </span>
      </button>
      <button type="button" className="tf-note-x" aria-label={t('chrome.notice.dismiss')} data-tip={t('chrome.notice.dismiss')} onClick={() => setOut(true)}>
        <Close />
      </button>
    </div>
  )
}
