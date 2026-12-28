// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { Fragment, memo, useLayoutEffect, useRef, type RefObject } from 'react'
import { useT, type T } from '../../../i18n'
import { cx } from '../../controls/Button'
import { DrawGuidelineIcon, NestedSessionsIcon, SignpostIcon } from '../../icons'
import { ownKeyTip } from '../../lib/keyHint'
import { focusMap } from '../map-focus'
import { MAP_KEYS } from '../map-keys'
import type { Tone } from './fading'
import { useScene } from './scene'

interface MapBoxTileProps {
  readonly id: string
  readonly x: number
  readonly y: number
  readonly w: number
  readonly h: number
  readonly name: string
  readonly messages: number | null
  readonly nested: number
  readonly hub: boolean
  readonly marked: boolean
  readonly tone: Tone
}

function spoken(t: T, { name, messages, nested, marked }: MapBoxTileProps): string {
  if (messages === null) return t(marked ? 'session-map.box.labelCountingMarked' : 'session-map.box.labelCounting', { name })
  return t(marked ? 'session-map.box.labelMarked' : 'session-map.box.label', { name, messages: t('session-map.count.messages', { n: messages }), nested })
}

const Name = ({ children }: { children: string }) => (
  <span className="smap-name">
    {children.split('_').map((part, i) => (
      <Fragment key={i}>
        {i > 0 && (
          <>
            _<wbr />
          </>
        )}
        {part}
      </Fragment>
    ))}
  </span>
)

function useFocusLeftToMap(): RefObject<HTMLButtonElement | null> {
  const tile = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    const el = tile.current
    return () => {
      if (el === document.activeElement) focusMap()
    }
  }, [])
  return tile
}

export const MapBoxTile = memo(function MapBoxTile(props: MapBoxTileProps) {
  const { id, x, y, w, h, name, messages, nested, hub, marked, tone } = props
  const t = useT()
  const tile = useFocusLeftToMap()
  const held = useScene((s) => (s.moving?.sessionId === id ? s.moving.at : null))
  return (
    <button
      ref={tile}
      type="button"
      className={cx('smap-box', hub && 'hub', marked && 'marked', tone)}
      data-box={id}
      aria-label={spoken(t, props)}
      style={{ left: held?.x ?? x, top: held?.y ?? y, width: w, height: h }}
    >
      <Name>{name}</Name>
      {marked && (
        <span className="smap-sign">
          <SignpostIcon />
          {t('session-map.dispatcher')}
        </span>
      )}
      <span className="smap-stats">
        {messages === null ? t('session-map.count.pending') : t('session-map.count.messages', { n: messages })}
        {nested > 0 && (
          <span>
            <NestedSessionsIcon />
            {t('session-map.count.nested', { n: nested })}
          </span>
        )}
      </span>
      <span className="smap-port" data-tip={t('session-map.box.draw')} data-key={ownKeyTip(MAP_KEYS.draw)['data-key']}>
        <DrawGuidelineIcon />
      </span>
    </button>
  )
})
