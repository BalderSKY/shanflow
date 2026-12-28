// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { MapCamera } from './camera'
import { boundsOf, clamp, toEdges, type Edges, type Rect, type Size } from './shapes'

export interface PanelPlace {
  readonly left: number
  readonly top: number
  readonly camera: MapCamera
}

export const SHEET_UP_TO = 610
const EDGE = 12
const ROOM = 20
const LEAST_ZOOM = 0.45
const ZOOM_OUT_COST = 2000

function slideInto(lo: number, hi: number, min: number, max: number): number {
  if (hi - lo > max - min) return (min + max - lo - hi) / 2
  if (lo < min) return min - lo
  return hi > max ? max - hi : 0
}

interface Showing {
  readonly subject: Edges
  readonly start: MapCamera
  readonly stage: Size
}

function moveInto(free: Edges, { subject, start, stage }: Showing): { camera: MapCamera; cost: number } {
  const fitting = Math.min((free.right - free.left) / (subject.right - subject.left), (free.bottom - free.top) / (subject.bottom - subject.top))
  const zoom = Math.min(start.zoom, Math.max(LEAST_ZOOM, fitting))
  const stageX = (x: number): number => (x - start.x) * zoom + stage.w / 2
  const stageY = (y: number): number => (y - start.y) * zoom + stage.h / 2
  const dx = slideInto(stageX(subject.left), stageX(subject.right), free.left, free.right)
  const dy = slideInto(stageY(subject.top), stageY(subject.bottom), free.top, free.bottom)
  return { camera: { x: start.x - dx / zoom, y: start.y - dy / zoom, zoom }, cost: Math.hypot(dx, dy) + (start.zoom - zoom) * ZOOM_OUT_COST }
}

const wholeStage = (stage: Size): Edges => ({ left: ROOM, right: stage.w - ROOM, top: ROOM, bottom: stage.h - ROOM })

export const cameraShowing = (rects: readonly Rect[], start: MapCamera, stage: Size): MapCamera =>
  moveInto(wholeStage(stage), { subject: toEdges(boundsOf(rects)), start, stage }).camera

export function placePanel(subject: readonly Rect[], start: MapCamera, stage: Size, panel: Size): PanelPlace {
  const bounds = boundsOf(subject)
  const showing = { subject: toEdges(bounds), start, stage }
  const place = (left: number, top: number, free: Partial<Edges>): PanelPlace & { cost: number } => ({ left, top, ...moveInto({ ...wholeStage(stage), ...free }, showing) })
  const [farLeft, farTop] = [stage.w - panel.w - EDGE, stage.h - panel.h - EDGE]
  const beside = clamp((bounds.y - start.y) * start.zoom + stage.h / 2 - panel.h / 2, EDGE, farTop)
  const [first, second] =
    stage.w <= SHEET_UP_TO
      ? [place(EDGE, farTop, { bottom: farTop - ROOM }), place(EDGE, EDGE, { top: panel.h + EDGE + ROOM })]
      : [place(EDGE, beside, { left: panel.w + EDGE + ROOM }), place(farLeft, beside, { right: farLeft - ROOM })]
  const { left, top, camera } = second.cost < first.cost ? second : first
  return { left, top, camera }
}

export const clampPanel = ({ left, top }: Pick<PanelPlace, 'left' | 'top'>, stage: Size, panel: Size): Pick<PanelPlace, 'left' | 'top'> => ({
  left: clamp(left, EDGE, stage.w - panel.w - EDGE),
  top: clamp(top, EDGE, stage.h - panel.h - EDGE)
})
