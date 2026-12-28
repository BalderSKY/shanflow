// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { MapDirection } from './camera'
import type { Point } from './shapes'

interface PlacedBox extends Point {
  readonly id: string
}

const STEPS: Record<MapDirection, readonly [number, number]> = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }

export function nearestBox<B extends PlacedBox>(from: Point, direction: MapDirection, boxes: readonly B[]): B | undefined {
  const [dx, dy] = STEPS[direction]
  let nearest: B | undefined
  let least = Infinity
  for (const box of boxes) {
    const [x, y] = [box.x - from.x, box.y - from.y]
    const far = Math.hypot(x, y) + Math.abs(y * dx - x * dy)
    if (x * dx + y * dy <= 0 || far >= least) continue
    nearest = box
    least = far
  }
  return nearest
}

export const nudged = ({ x, y }: Point, direction: MapDirection, by = 12): Point => ({ x: x + STEPS[direction][0] * by, y: y + STEPS[direction][1] * by })

export const inReadingOrder = <B extends Point>(boxes: readonly B[]): B[] => boxes.toSorted((p, q) => p.y - q.y || p.x - q.x)
