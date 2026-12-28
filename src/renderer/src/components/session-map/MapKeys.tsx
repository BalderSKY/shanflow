// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { MessageKey } from '@shared/i18n'
import { useT } from '../../i18n'
import { chordLabel, keyText, platform } from '../lib/chords'
import { ENTER, ESC } from '../lib/keyHint'
import { IconButton } from '../controls'
import { Close } from '../icons'
import { MAP_KEYS } from './map-keys'
import { mapState, useSessionMap } from './map-store'

type Row = readonly [does: MessageKey, ...keys: string[]]

function rows(arrows: string): Row[] {
  return [
    ['session-map.keys.nearest', arrows],
    ['session-map.keys.move', platform() === 'mac' ? '⌥' : 'Alt', arrows],
    ['session-map.keys.open', keyText(ENTER)],
    ['session-map.keys.draw', keyText(MAP_KEYS.draw)],
    ['session-map.keys.menu', keyText({ key: 'F10', shift: true })],
    ['session-map.keys.takeOff', keyText(MAP_KEYS.takeOff)],
    ['board.head.byTitle', chordLabel('find')],
    ['session-map.keys.zoom', keyText(MAP_KEYS.zoomIn), keyText(MAP_KEYS.zoomOut)],
    ['session-map.keys.fit', keyText(MAP_KEYS.fit)],
    ['session-map.keys.undo', keyText(MAP_KEYS.undo)],
    ['session-map.keys.list', keyText(MAP_KEYS.list)],
    ['session-map.keys.back', keyText(ESC)]
  ]
}

export function MapKeys() {
  const t = useT()
  const open = useSessionMap((s) => s.keys)
  const { setKeys } = mapState()
  if (!open) return null
  return (
    <section className="smap-keys" role="dialog" aria-label={t('session-map.keys.title')}>
      <div className="smap-keys-head">
        <h2>{t('session-map.keys.title')}</h2>
        <IconButton small variant="ghost" label={t('session-map.keys.close')} onClick={() => setKeys(false)}>
          <Close />
        </IconButton>
      </div>
      <dl>
        {rows(t('session-map.keys.arrows')).map(([does, ...keys]) => (
          <div key={does}>
            <dt>{t(does)}</dt>
            <dd>
              {keys.map((k) => (
                <kbd key={k} className="kbd">{k}</kbd>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
