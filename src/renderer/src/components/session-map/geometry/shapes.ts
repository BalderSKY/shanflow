// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { SessionMapPoint } from '@shared/protocol'

export type Point = SessionMapPoint

export interface Size {
  readonly w: number
  readonly h: number
}

export interface Rect extends Point, Size {}

export const at = (x: number, y: number): Point => ({ x, y })

export const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(value, max))

export const distance = (p: Point, q: Point): number => Math.sqrt((q.x - p.x) ** 2 + (q.y - p.y) ** 2)

export const isWithin = (p: Point, rect: Rect, margin: number): boolean =>
  Math.abs(p.x - rect.x) < rect.w / 2 + margin && Math.abs(p.y - rect.y) < rect.h / 2 + margin

export const overlaps = (r: Rect, o: Rect, marginX: number, marginY: number): boolean =>
  Math.abs(r.x - o.x) < (r.w + o.w) / 2 + marginX && Math.abs(r.y - o.y) < (r.h + o.h) / 2 + marginY

export function extentOf(points: readonly Point[]): Rect {
  let [left, right, top, bottom] = [Infinity, -Infinity, Infinity, -Infinity]
  for (const { x, y } of points) {
    left = Math.min(left, x)
    right = Math.max(right, x)
    top = Math.min(top, y)
    bottom = Math.max(bottom, y)
  }
  return { x: (left + right) / 2, y: (top + bottom) / 2, w: right - left, h: bottom - top }
}

export const boundsOf = (rects: readonly Rect[]): Rect =>
  extentOf(rects.flatMap((r) => [at(r.x - r.w / 2, r.y - r.h / 2), at(r.x + r.w / 2, r.y + r.h / 2)]))

export interface Edges {
  readonly left: number
  readonly right: number
  readonly top: number
  readonly bottom: number
}

export const toEdges = ({ x, y, w, h }: Rect): Edges => ({ left: x - w / 2, right: x + w / 2, top: y - h / 2, bottom: y + h / 2 })
