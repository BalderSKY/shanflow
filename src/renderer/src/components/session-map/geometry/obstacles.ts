// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { extentOf, toEdges, type Edges, type Point, type Rect } from './shapes'

export interface MapBoxRect extends Rect {
  readonly id: string
  readonly hub: boolean
}

export type Corners = readonly Point[]

const CLEAR_OF_BOX = 9
const INTO_OWN_BOX = -3

export const keepOffAreas = (boxes: readonly MapBoxRect[], ends: readonly [string, string]): Edges[] =>
  boxes.map((box) => {
    const margin = 2 * (ends.includes(box.id) ? INTO_OWN_BOX : CLEAR_OF_BOX)
    return toEdges({ x: box.x, y: box.y, w: box.w + margin, h: box.h + margin })
  })

const holds = (area: Edges, { x, y }: Point): boolean => x > area.left && x < area.right && y > area.top && y < area.bottom

export function boxesMetByCurve(points: readonly Point[], areas: readonly Edges[]): number {
  const extent = toEdges(extentOf(points))
  const isNear = (area: Edges): boolean => extent.left < area.right && extent.right > area.left && extent.top < area.bottom && extent.bottom > area.top
  return areas.filter((area) => isNear(area) && points.some((p) => holds(area, p))).length
}
