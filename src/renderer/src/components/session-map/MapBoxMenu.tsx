// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useT } from '../../i18n'
import { Minus, DrawGuidelineIcon, SignpostIcon } from '../icons'
import { keyText } from '../lib/chords'
import { RailMenu } from '../sidebar/RailMenu'
import { focusMap } from './map-focus'
import { MAP_KEYS } from './map-keys'
import type { MapMenuAt, MapState } from './map-state'
import { mapState, useSessionMap } from './map-store'

export function MapBoxMenu({ menu: { sessionId, pos } }: { menu: MapMenuAt }): React.JSX.Element {
  const t = useT()
  const marked = useSessionMap((s) => s.shown.dispatcher === sessionId)
  const close = (): void => mapState().setMenu(null)
  const run = (act: (s: MapState) => unknown, boxStays = true) => () => {
    if (!pos.fromKeyboard || !boxStays) focusMap()
    close()
    act(mapState())
  }
  return (
    <RailMenu pos={pos} onClose={close} className="ctx-menu smap-menu">
      <button onClick={run((s) => s.beginDrawing(sessionId))}>
        <DrawGuidelineIcon />
        {t('session-map.head.draw')}
        <span className="key">{keyText(MAP_KEYS.draw)}</span>
      </button>
      <button onClick={run((s) => s.toggleDispatcher(sessionId))}>
        <SignpostIcon />
        {t(marked ? 'session-map.dispatcher.unmark' : 'session-map.dispatcher.mark')}
      </button>
      <div className="rail-div" />
      <button onClick={run((s) => s.takeOff(sessionId), false)}>
        <Minus />
        {t('session-map.box.takeOff')}
        <span className="key">{keyText(MAP_KEYS.takeOff)}</span>
      </button>
    </RailMenu>
  )
}
