// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useT } from '../../../i18n'
import { Button, Switch } from '../../controls'
import { DrawGuidelineIcon, SignpostIcon } from '../../icons'
import { focusMap } from '../map-focus'
import { nameIn, nestedIn } from '../map-facts'
import { mapState, useSessionMap } from '../map-store'
import { PeersOffMap, PeersOnMap } from './BoxPeers'
import { PanelHead } from './PanelHead'

function Nested({ sessionId }: { sessionId: string }) {
  const t = useT()
  const sessions = useSessionMap((s) => s.sessions)
  const nested = nestedIn(sessions, sessionId)
  if (!nested.length) return null
  return (
    <details className="smap-nested">
      <summary>{t('session-map.box.includes', { n: nested.length })}</summary>
      {nested.map((x) => (
        <p key={x.id}>{x.title}</p>
      ))}
    </details>
  )
}

function DispatcherSwitch({ sessionId }: { sessionId: string }) {
  const t = useT()
  const marked = useSessionMap((s) => s.shown.dispatcher === sessionId)
  return (
    <div className={marked ? 'smap-duty marked' : 'smap-duty'}>
      <span className="nm">
        <SignpostIcon />
        {t('session-map.dispatcher')}
      </span>
      <span className="sub">{t('session-map.dispatcher.sub')}</span>
      <Switch on={marked} ariaLabel={t('session-map.dispatcher')} onChange={() => void mapState().toggleDispatcher(sessionId)} />
    </div>
  )
}

export function BoxDetail({ sessionId }: { sessionId: string }) {
  const t = useT()
  const name = useSessionMap((s) => nameIn(s.sessions, sessionId))
  const messages = useSessionMap((s) => s.totals && s.totals.session(sessionId))
  const takeOff = (): void => {
    focusMap()
    void mapState().takeOff(sessionId)
  }
  return (
    <>
      <PanelHead>{name}</PanelHead>
      <div className="smap-detail">
        <div className="smap-total">
          <strong>{messages === null ? t('session-map.count.pending') : t('session-map.count.messages', { n: messages })}</strong>
          <span>{t('session-map.head.period')}</span>
        </div>
        <Nested sessionId={sessionId} />
        <div className="smap-boxacts">
          <Button onClick={() => mapState().beginDrawing(sessionId)}>
            <DrawGuidelineIcon />
            {t('session-map.head.draw')}
          </Button>
          <Button onClick={takeOff}>{t('session-map.box.takeOff')}</Button>
        </div>
        <DispatcherSwitch sessionId={sessionId} />
        <PeersOnMap sessionId={sessionId} />
        <PeersOffMap sessionId={sessionId} />
      </div>
    </>
  )
}
