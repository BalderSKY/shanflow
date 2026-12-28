// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { SessionMapBox } from '@shared/protocol'
import { boxSize, type MapBoxNaming } from '@shared/session-map/map-placing'
import { pairKey, type MapPair } from '@shared/session-map/map-pairs'
import { useT, type T } from '../../../i18n'
import type { LabelText } from '../geometry/labels'
import { drawLines, type MapLine } from '../geometry/map-lines'
import type { MapBoxRect } from '../geometry/obstacles'
import { nameIn } from '../map-facts'
import type { MapSelection } from '../map-state'
import { useSessionMap } from '../map-store'
import type { DrawnMap } from './camera-desk'
import { useScene } from './scene'
import { labelWidth } from './text-width'

function countText(t: T, { messages, kind }: MapPair): string {
  if (messages === null) return t('session-map.count.pending')
  if (kind === 'unused') return t('session-map.line.unused')
  return kind === 'new' ? t('session-map.line.new') : t.number(messages)
}

export const rectOf = (box: SessionMapBox, naming: MapBoxNaming): MapBoxRect => ({ id: box.sessionId, x: box.x, y: box.y, hub: !!box.hub, ...boxSize(box, naming) })

export function useBoxRects(): MapBoxRect[] {
  const shown = useSessionMap((s) => s.shown)
  const hub = useSessionMap((s) => s.hub)
  const sessions = useSessionMap((s) => s.sessions)
  const naming = { hub, dispatcher: shown.dispatcher, nameOf: (id: string) => nameIn(sessions, id) }
  return shown.boxes.map((box) => rectOf(box, naming))
}

function previewOf(selected: MapSelection | null, pairs: readonly MapPair[], boxes: readonly MapBoxRect[], text: LabelText): MapLine | null {
  if (selected?.kind !== 'edit') return null
  const { from: a, to: b } = selected
  const id = pairKey(a, b)
  if (pairs.some((pair) => pair.id === id)) return null
  const drafted: MapPair = { id, a, b, messages: 0, guidelines: [], kind: 'new', arrowAtA: false, arrowAtB: true }
  return drawLines([...pairs, drafted], boxes, text).at(-1)!
}

export function useMapDrawing(): DrawnMap {
  const t = useT()
  const pairs = useSessionMap((s) => s.pairs)
  const selected = useSessionMap((s) => s.selected)
  const moving = useScene((s) => s.moving)
  const still = useBoxRects()
  const boxes = moving ? still.map((box) => (box.id === moving.sessionId ? { ...box, ...moving.at } : box)) : still
  const text: LabelText = { countOf: ({ pair }) => countText(t, pair), widthOf: labelWidth }
  return { boxes, lines: drawLines(pairs, boxes, text), preview: previewOf(selected, pairs, boxes, text) }
}
