// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Corners } from './obstacles'
import type { Point } from './shapes'

interface Stretch {
  readonly lane: number
  readonly from: number
  readonly to: number
}

const SAME_LANE = 9
const LEAST_SHARED = 12

const levelStretch = (p: Point, q: Point): Stretch => ({ lane: p.y, from: Math.min(p.x, q.x), to: Math.max(p.x, q.x) })
const uprightStretch = (p: Point, q: Point): Stretch => ({ lane: p.x, from: Math.min(p.y, q.y), to: Math.max(p.y, q.y) })

const isShared = (stretch: Stretch, taken: readonly Stretch[]): boolean => {
  for (const other of taken) {
    if (Math.abs(stretch.lane - other.lane) < SAME_LANE && Math.min(stretch.to, other.to) - Math.max(stretch.from, other.from) > LEAST_SHARED) return true
  }
  return false
}

export class StretchesInUse {
  private readonly level: Stretch[] = []
  private readonly upright: Stretch[] = []

  public add(corners: Corners): void {
    for (let i = 1; i < corners.length; i++) {
      const [p, q] = [corners[i - 1]!, corners[i]!]
      if (p.y === q.y) this.level.push(levelStretch(p, q))
      else this.upright.push(uprightStretch(p, q))
    }
  }

  public countShared(corners: Corners, enough: number): number {
    let shared = 0
    for (let i = 1; i < corners.length && shared < enough; i++) {
      const p = corners[i - 1]!
      const q = corners[i]!
      const isLevel = p.y === q.y
      if (isLevel ? isShared(levelStretch(p, q), this.level) : isShared(uprightStretch(p, q), this.upright)) shared++
    }
    return shared
  }
}
