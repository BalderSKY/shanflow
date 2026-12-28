// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { SessionMapBox, SessionMapCount, SessionMapPoint } from '@shared/protocol'
import { orderByTraffic } from './map-order'
import type { MapDocument } from './map-pairs'

export { orderByTraffic }

export interface MapBoxSize {
  w: number
  h: number
}

export interface MapBoxNaming {
  hub: string | null
  dispatcher: string | null
  nameOf(sessionId: string): string
}

export interface MapPlacing extends MapDocument, MapBoxNaming {
  counts: readonly SessionMapCount[]
  ranking: readonly string[]
}

const HUB_SIZE: MapBoxSize = { w: 204, h: 102 }
const BOX_SIZE: MapBoxSize = { w: 232, h: 56 }
const TALL_BOX_SIZE: MapBoxSize = { w: 232, h: 76 }
const ONE_LINE_NAME = 27
const ROW = 76
const ROW_GAP = 10
const SIDE_GAP = 20

export const HUB_TO_COLUMN = 560

export function boxSize(box: SessionMapBox, { hub, dispatcher, nameOf }: MapBoxNaming): MapBoxSize {
  if (box.hub && box.sessionId === hub) return HUB_SIZE
  return box.sessionId === dispatcher || nameOf(box.sessionId).length > ONE_LINE_NAME ? TALL_BOX_SIZE : BOX_SIZE
}

const isTaken = (at: SessionMapPoint, height: number, placing: MapPlacing): boolean =>
  placing.boxes.some((box) => Math.abs(box.x - at.x) < BOX_SIZE.w + SIDE_GAP && Math.abs(box.y - at.y) < (boxSize(box, placing).h + height) / 2 + ROW_GAP)

function columnTop({ boxes, ranking }: MapPlacing): SessionMapPoint {
  const placedHub = boxes.find((box) => box.hub)
  if (placedHub) return { x: placedHub.x + HUB_TO_COLUMN, y: placedHub.y }
  const busiest = ranking.find((id) => boxes.some((box) => box.sessionId === id))
  const { x, y } = boxes.find((box) => box.sessionId === busiest) ?? boxes[0] ?? { x: 0, y: 0 }
  return { x, y }
}

export function freeSlots(count: number, placing: MapPlacing, height: number = BOX_SIZE.h, row: number = ROW): SessionMapPoint[] {
  const { x, y } = columnTop(placing)
  const middle = count % 2 ? 0 : 0.5
  const found: SessionMapPoint[] = []
  for (let k = 0; found.length < count; k++) {
    for (const step of k ? [k, -k] : [0]) {
      const at = { x, y: y + (step - middle) * row }
      if (found.length < count && !isTaken(at, height, placing)) found.push(at)
    }
  }
  return found.sort((p, q) => p.y - q.y)
}

function hubPlace(placing: MapPlacing): SessionMapPoint {
  const at = columnTop(placing)
  at.x -= HUB_TO_COLUMN
  while (isTaken(at, HUB_SIZE.h, placing)) at.y += ROW
  return at
}

export function placeSessions(sessionIds: readonly string[], placing: MapPlacing): SessionMapBox[] {
  const fresh = sessionIds.filter((id) => !placing.boxes.some((box) => box.sessionId === id))
  const hub = fresh.find((id) => id === placing.hub && !placing.boxes.some((box) => box.hub))
  const placedHub: SessionMapBox[] = hub ? [{ sessionId: hub, ...hubPlace(placing), hub: true }] : []
  const others = orderByTraffic(fresh.filter((id) => id !== hub), placing.guidelines, placing.counts)
  const [tallest = 0, next = 0] = others.map((sessionId) => boxSize({ sessionId, x: 0, y: 0 }, placing).h).sort((p, q) => q - p)
  const slots = freeSlots(others.length, { ...placing, boxes: [...placing.boxes, ...placedHub] }, tallest, Math.max(ROW, (tallest + next) / 2 + ROW_GAP))
  return [...placedHub, ...others.map((sessionId, i) => ({ sessionId, ...slots[i]! }))]
}

export const arrangeBoxes = (placing: MapPlacing): SessionMapBox[] =>
  placeSessions(placing.boxes.map((box) => box.sessionId), { ...placing, boxes: [] })
