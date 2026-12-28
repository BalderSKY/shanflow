// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { SessionMapView } from '@shared/protocol'
import { HUB_TO_COLUMN } from '@shared/session-map/map-placing'
import { at, clamp, type Point, type Rect, type Size } from './shapes'

export interface MapCamera extends Point {
  readonly zoom: number
}

export type MapDirection = 'left' | 'right' | 'up' | 'down'

const MIN_ZOOM = 0.1
const MAX_ZOOM = 2
const FIT_ROOM: Size = { w: 48, h: 44 }
const TOO_SMALL_TO_FIT = 0.73
const READABLE = 0.75
const NARROW_MAX_ZOOM = 0.95
const HALF_COLUMN = 116
const EDGE = 12
const OUT_OF_VIEW = 24
const KEPT_WIDTH_SHARE = 0.25

export const HOME: MapCamera = { x: 0, y: 0, zoom: 1 }

export const toStage = (p: Point, camera: MapCamera, stage: Size): Point =>
  at((p.x - camera.x) * camera.zoom + stage.w / 2, (p.y - camera.y) * camera.zoom + stage.h / 2)

export const toMap = (p: Point, camera: MapCamera, stage: Size): Point =>
  at(camera.x + (p.x - stage.w / 2) / camera.zoom, camera.y + (p.y - stage.h / 2) / camera.zoom)

export const pan = (camera: MapCamera, dx: number, dy: number): MapCamera => ({ ...camera, x: camera.x + dx / camera.zoom, y: camera.y + dy / camera.zoom })

export function zoomAround(camera: MapCamera, factor: number, stage: Size, point: Point = at(stage.w / 2, stage.h / 2)): MapCamera {
  const zoom = clamp(camera.zoom * factor, MIN_ZOOM, MAX_ZOOM)
  const before = toMap(point, camera, stage)
  const after = toMap(point, { ...camera, zoom }, stage)
  return { x: camera.x + before.x - after.x, y: camera.y + before.y - after.y, zoom }
}

export const fitCamera = (drawn: Rect, stage: Size): MapCamera => ({
  x: drawn.x,
  y: drawn.y,
  zoom: clamp(Math.min((stage.w - FIT_ROOM.w) / drawn.w, (stage.h - FIT_ROOM.h) / drawn.h), MIN_ZOOM, 1)
})

export function openingCamera(drawn: Rect, stage: Size, placedHub: Rect | undefined): MapCamera {
  if ((stage.w - FIT_ROOM.w) / drawn.w >= TOO_SMALL_TO_FIT) return fitCamera(drawn, stage)
  const tall = Math.min(NARROW_MAX_ZOOM, (stage.h - 32) / drawn.h)
  const leftEdge = placedHub ? placedHub.x - placedHub.w / 2 : drawn.x - drawn.w / 2
  const columnEdge = placedHub ? placedHub.x + HUB_TO_COLUMN + HALF_COLUMN : drawn.x + drawn.w / 2
  const zoom = Math.max(MIN_ZOOM, Math.min(tall, (stage.w - 2 * EDGE) / (columnEdge - leftEdge)))
  const halfStage = stage.w / 2 - EDGE
  if (!placedHub || zoom >= READABLE) return { x: leftEdge + halfStage / zoom, y: drawn.y, zoom }
  const columnZoom = Math.max(READABLE, tall)
  return { x: columnEdge - halfStage / columnZoom, y: drawn.y, zoom: columnZoom }
}

export function revealBox(box: Point, camera: MapCamera, stage: Size): MapCamera {
  const p = toStage(box, camera, stage)
  const marginX = Math.min(132 * camera.zoom + 10, stage.w / 2)
  const marginY = Math.min(56 * camera.zoom + 10, stage.h / 2)
  return pan(camera, p.x - clamp(p.x, marginX, stage.w - marginX), p.y - clamp(p.y, marginY, stage.h - marginY))
}

export function directionOutOfView(box: Rect, camera: MapCamera, stage: Size): MapDirection | null {
  const { x, y } = toStage(box, camera, stage)
  const [halfW, halfH] = [(box.w / 2) * camera.zoom, (box.h / 2) * camera.zoom]
  if (x + halfW < OUT_OF_VIEW) return 'left'
  if (x - halfW > stage.w - OUT_OF_VIEW) return 'right'
  if (y + halfH < OUT_OF_VIEW) return 'up'
  return y - halfH > stage.h - OUT_OF_VIEW ? 'down' : null
}

export const keptCamera = (kept: SessionMapView | undefined, stage: Size): MapCamera | null =>
  kept && Math.abs(kept.panelWidth - stage.w) < kept.panelWidth * KEPT_WIDTH_SHARE ? { x: kept.x, y: kept.y, zoom: kept.zoom } : null

export const isSameCamera = (p: MapCamera, q: MapCamera): boolean => Math.abs(p.x - q.x) < 0.5 && Math.abs(p.y - q.y) < 0.5 && Math.abs(p.zoom - q.zoom) < 0.001
