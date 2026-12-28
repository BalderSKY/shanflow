// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { pairsInFocus } from '@shared/session-map/map-pairs'
import { useT } from '../../i18n'
import { Button, IconButton } from '../controls'
import { ArrangeBoxesIcon, FitMapIcon, MapKeysIcon, MapUndoIcon, Minus, Plus } from '../icons'
import { nameIn } from './map-facts'
import { MAP_KEYS } from './map-keys'
import type { MapWay } from './map-state'
import { mapState, useSessionMap } from './map-store'
import { useTitleMatches } from './title-matches'

const ARROW: Record<MapWay, string> = { left: '←', right: '→', up: '↑', down: '↓' }
const LEAST_TO_ARRANGE = 3

function MapSummary() {
  const t = useT()
  const pairs = useSessionMap((s) => s.pairs)
  const filter = useSessionMap((s) => s.filter)
  const leftOut = useSessionMap((s) => (s.withoutHub ? s.hub : null))
  const boxes = useSessionMap((s) => s.shown.boxes.length)
  const counting = useSessionMap((s) => s.totals === null)
  const found = useTitleMatches()
  const visible = pairsInFocus(pairs, filter, leftOut, found)
  const whole = filter === 'all' && leftOut === null
  const sessions = found?.size ?? (whole ? boxes : new Set(visible.flatMap((p) => [p.a, p.b])).size)
  const messages = visible.reduce((n, p) => n + (p.messages ?? 0), 0)
  return (
    <div className="smap-sum">
      <span className="wide">{t('session-map.count.sessions', { n: sessions })}</span>
      <span>{counting ? t('session-map.count.pending') : t('session-map.count.pairs', { n: visible.length })}</span>
      <span>{counting ? t('session-map.count.pending') : t('session-map.count.messages', { n: messages })}</span>
    </div>
  )
}

function ToHub() {
  const t = useT()
  const way = useSessionMap((s) => s.look.hubWay)
  const hub = useSessionMap((s) => (s.hub ? nameIn(s.sessions, s.hub) : ''))
  const canvas = useSessionMap((s) => s.canvas)
  if (!way || !canvas) return null
  return (
    <Button small variant="ghost" className="smap-tohub" aria-label={t('session-map.foot.toHub', { name: hub })} onClick={() => canvas.showHub()}>
      <span aria-hidden="true">{ARROW[way]}</span>
      <span className="nm">{hub}</span>
    </Button>
  )
}

export function MapFoot() {
  const t = useT()
  const canUndo = useSessionMap((s) => (s.map?.undoSteps ?? 0) > 0)
  const canArrange = useSessionMap((s) => s.shown.boxes.length >= LEAST_TO_ARRANGE)
  const keys = useSessionMap((s) => s.keys)
  const zoom = useSessionMap((s) => s.look.zoom)
  const canvas = useSessionMap((s) => s.canvas)
  const { undo, arrange, setKeys } = mapState()
  const percent = t.number(zoom, { style: 'percent' })
  return (
    <div className="smap-foot">
      <MapSummary />
      <ToHub />
      <span className="smap-grow" />
      <IconButton small variant="ghost" label={t('common.undo')} keys={MAP_KEYS.undo} disabled={!canUndo} onClick={() => void undo()}>
        <MapUndoIcon />
      </IconButton>
      {canArrange && (
        <IconButton small variant="ghost" label={t('session-map.foot.arrange')} onClick={() => void arrange()}>
          <ArrangeBoxesIcon />
        </IconButton>
      )}
      <IconButton small variant="ghost" className="smap-keysbtn" label={t('session-map.foot.keys')} keys={MAP_KEYS.list} aria-expanded={keys} onClick={() => setKeys(!keys)}>
        <MapKeysIcon />
      </IconButton>
      <IconButton small variant="ghost" label={t('session-map.foot.zoomOut')} keys={MAP_KEYS.zoomOut} onClick={() => canvas?.zoom('out')}>
        <Minus />
      </IconButton>
      <Button small variant="ghost" className="smap-zoom" tip={t('session-map.foot.fit')} keys={MAP_KEYS.fit} aria-label={t('session-map.foot.zoomed', { zoom: percent })} onClick={() => canvas?.fit()}>
        {percent}
      </Button>
      <IconButton small variant="ghost" label={t('session-map.foot.zoomIn')} keys={MAP_KEYS.zoomIn} onClick={() => canvas?.zoom('in')}>
        <Plus />
      </IconButton>
      <IconButton small variant="ghost" label={t('session-map.foot.fit')} keys={MAP_KEYS.fit} onClick={() => canvas?.fit()}>
        <FitMapIcon />
      </IconButton>
    </div>
  )
}
