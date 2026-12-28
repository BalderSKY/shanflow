// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { ConversationSummary, Session } from '@shared/protocol'
import { useStore } from '../../store'
import { nestStateWord } from '../../store/nesting'
import { timeLabel } from '../browser/menu/when'
import { SentPlane } from '../icons'
import { rosterGlyph, statusVerb } from '../lib/presence'
import { StatusGlyph } from '../lib/StatusGlyph'
import { useRowFacts } from '../sidebar/row-facts'
import { ByDay } from './ByDay'
import { PeerName, usePeer } from './peer'

function PeerState({ session }: { session: Session }): React.JSX.Element | null {
  const { status, unseen, offline, ask } = useRowFacts(session)
  const glyph = rosterGlyph(status, unseen, offline)
  if (glyph !== 'run' && glyph !== 'perm' && glyph !== 'ask') return null
  return (
    <span className="pmsg-state" data-tip={statusVerb(status, unseen, offline, ask) ?? nestStateWord(status)}>
      <StatusGlyph glyph={glyph} />
    </span>
  )
}

function MessageRow({ sessionId, last, current }: { sessionId: string; last: ConversationSummary; current: boolean }): React.JSX.Element {
  const peer = usePeer(sessionId, last.peerId)
  const showConversation = useStore((s) => s.showConversation)
  return (
    <button type="button" className={current ? 'pmsg-row cur' : 'pmsg-row'} aria-current={current || undefined} onClick={() => showConversation(last.peerId)}>
      <span className="pmsg-l1">
        <PeerName peer={peer} />
        <span className="pmsg-at">
          {peer.session && <PeerState session={peer.session} />}
          {timeLabel(Date.parse(last.lastAt))}
        </span>
      </span>
      <span className="pmsg-l2">
        {last.lastMine && <SentPlane />}
        <span className="pmsg-last">{last.lastTitle ?? last.lastText}</span>
      </span>
    </button>
  )
}

export function MessageList({ sessionId, conversations, current }: { sessionId: string; conversations: ConversationSummary[]; current: string | null }): React.JSX.Element {
  return (
    <div className="pmsg-list">
      <ByDay
        items={conversations}
        at={(c) => c.lastAt}
        draw={(c) => <MessageRow key={c.peerId} sessionId={sessionId} last={c} current={c.peerId === current} />}
      />
    </div>
  )
}
