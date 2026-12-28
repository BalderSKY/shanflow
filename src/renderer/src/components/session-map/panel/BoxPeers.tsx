// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { ReactNode } from 'react'
import { touchesSession } from '@shared/session-map/map-pairs'
import { isOnMap } from '@shared/session-map/map-rules'
import { useT } from '../../../i18n'
import { Plus } from '../../icons'
import { nameIn } from '../map-facts'
import { mapState, useSessionMap } from '../map-store'
import { KindMark } from './KindMark'

interface PeerRowProps {
  mark: ReactNode
  name: string
  messages: number | null
  label: string
  onPick: () => void
}

function PeerRow({ mark, name, messages, label, onPick }: PeerRowProps) {
  const t = useT()
  return (
    <button type="button" className="smap-pick smap-peer" aria-label={label} onClick={onPick}>
      {mark}
      <span className="nm">{name}</span>
      <span className="num">{messages === null ? t('session-map.count.pending') : t.number(messages)}</span>
    </button>
  )
}

export function PeersOnMap({ sessionId }: { sessionId: string }) {
  const t = useT()
  const pairs = useSessionMap((s) => s.pairs)
  const sessions = useSessionMap((s) => s.sessions)
  const own = pairs.filter((p) => touchesSession(p, sessionId)).sort((p, q) => (q.messages ?? 0) - (p.messages ?? 0))
  if (!own.length) return null
  return (
    <div className="smap-peers">
      <h3>{t('session-map.box.on')}</h3>
      {own.map(({ id, a, b, messages, kind }) => {
        const peer = a === sessionId ? b : a
        const name = nameIn(sessions, peer)
        const counted = messages === null ? t('session-map.count.pending') : t('session-map.count.messages', { n: messages })
        const label = t('session-map.line.pair', { a: nameIn(sessions, sessionId), b: name, messages: counted, kind: t(`session-map.kind.${kind}`) })
        return <PeerRow key={id} mark={<KindMark kind={kind} />} name={name} messages={messages} label={label} onPick={() => mapState().selectPair(sessionId, peer)} />
      })}
    </div>
  )
}

export function PeersOffMap({ sessionId }: { sessionId: string }) {
  const t = useT()
  const shown = useSessionMap((s) => s.shown)
  const totals = useSessionMap((s) => s.totals)
  const ranking = useSessionMap((s) => s.ranking)
  const sessions = useSessionMap((s) => s.sessions)
  const others = ranking
    .filter((id) => !isOnMap(shown, id))
    .map((id) => ({ id, name: nameIn(sessions, id), messages: totals ? totals.pair(sessionId, id) : 0 }))
    .filter((peer) => peer.messages > 0)
    .sort((p, q) => q.messages - p.messages)
  if (!others.length) return null
  return (
    <div className="smap-peers">
      <h3>{t('session-map.box.off')}</h3>
      {others.map(({ id, name, messages }) => (
        <PeerRow key={id} mark={<Plus />} name={name} messages={messages} label={t('session-map.box.addPeer', { name })} onPick={() => void mapState().addSession(id)} />
      ))}
    </div>
  )
}
