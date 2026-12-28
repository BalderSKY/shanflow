// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { pairKey, type MapPair } from '@shared/session-map/map-pairs'
import { useT } from '../../../i18n'
import { nameIn } from '../map-facts'
import { useSessionMap } from '../map-store'
import { GuidelineWay } from './GuidelineWay'
import { KindMark } from './KindMark'
import { NoMessages, PairMessages } from './PairMessages'
import { PanelHead } from './PanelHead'
import { usePairMessages } from './usePairMessages'

type LineFacts = Pick<MapPair, 'kind' | 'messages'>

const NOT_COUNTED: LineFacts = { kind: 'plain', messages: null }

function Traffic({ a, b, messages }: { a: string; b: string; messages: number | null }) {
  const t = useT()
  const there = useSessionMap((s) => s.totals?.sent(a, b) ?? 0)
  const back = useSessionMap((s) => s.totals?.sent(b, a) ?? 0)
  return (
    <>
      <div className="smap-total">
        <strong>{t('session-map.head.period')}</strong>
        <span>{messages === null ? t('session-map.count.pending') : t('session-map.count.messages', { n: messages })}</span>
      </div>
      <div className="smap-share" aria-hidden="true">
        {there > 0 && <i style={{ flexGrow: there }} />}
        {back > 0 && <i className="back" style={{ flexGrow: back }} />}
      </div>
    </>
  )
}

export function LineDetail({ a, b }: { a: string; b: string }) {
  const t = useT()
  const { kind, messages } = useSessionMap((s) => s.pairs.find((p) => p.id === pairKey(a, b))) ?? NOT_COUNTED
  const dispatcher = useSessionMap((s) => (s.shown.dispatcher ? nameIn(s.sessions, s.shown.dispatcher) : ''))
  const read = usePairMessages(a, b, messages !== 0)
  return (
    <>
      <PanelHead>
        <KindMark kind={kind} />
        {t(`session-map.kind.${kind}`)}
      </PanelHead>
      <div className="smap-detail" onScroll={read.onScroll}>
        <Traffic a={a} b={b} messages={messages} />
        <GuidelineWay from={a} to={b} />
        <GuidelineWay from={b} to={a} />
        <p className="smap-advice">{kind === 'covered' ? t('session-map.panel.adviceDispatcher', { name: dispatcher }) : t('session-map.panel.advice')}</p>
        {messages === 0 ? <NoMessages kind={kind} /> : <PairMessages messages={read.messages} expected={messages ?? 1} />}
      </div>
    </>
  )
}
