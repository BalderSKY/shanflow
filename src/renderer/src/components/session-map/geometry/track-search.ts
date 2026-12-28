// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Corners } from './obstacles'
import type { Sides } from './route-choice'
import { at, type Edges, type Point } from './shapes'
import type { StretchesInUse } from './stretches'

export interface FoundTrack {
  readonly corners: Corners
  readonly sides: Sides
}

export interface TrackEnds {
  readonly s: Point
  readonly t: Point
  readonly sides: Sides
}

export interface TrackGround {
  readonly areas: readonly Edges[]
  readonly lanes: readonly number[]
  readonly inUse: StretchesInUse
}

export const BOX_MET_COST = 3000
const SHARED_STRETCH_COST = 400
const STEPS_OUT = [28, 42]
const TURNS_BETWEEN = [0.2, 0.35, 0.5, 0.65, 0.8]

interface Lane {
  readonly y: number
  readonly climb: number
  readonly areas: readonly number[]
}

const isBetween = (lo: number, hi: number, p: number, q: number): boolean => (p < hi || q < hi) && (p > lo || q > lo)

export class TrackSearch {
  private readonly lastMet: number[]
  private tries = 0
  private best: FoundTrack | undefined

  public constructor(private readonly ground: TrackGround, private bestCost: number) {
    this.lastMet = ground.areas.map(() => 0)
  }

  public get found(): FoundTrack | undefined {
    return this.best
  }

  public tryAcross({ s, t, sides }: TrackEnds, cost: number): void {
    const length = Math.abs(t.x - s.x) + Math.abs(t.y - s.y)
    for (const share of TURNS_BETWEEN) {
      const x = s.x + (t.x - s.x) * share
      this.tries++
      const met = this.metAlong(this.rowAt(s.y), s.x, x) + this.metUpright(this.columnAt(x), s.y, t.y) + this.metAlong(this.rowAt(t.y), x, t.x)
      this.keep(cost + length + met * BOX_MET_COST, sides, () => [s, at(x, s.y), at(x, t.y), t])
    }
  }

  public tryLanes({ s, t, sides }: TrackEnds, lanes: readonly Lane[], cost: number): void {
    const [rowOfS, rowOfT] = [this.rowAt(s.y), this.rowAt(t.y)]
    for (const out of STEPS_OUT) {
      const from = s.x + sides[0] * out
      const to = t.x + sides[1] * out
      const [columnOfS, columnOfT] = [this.columnAt(from), this.columnAt(to)]
      for (const { y, climb, areas } of lanes) {
        const length = cost + 2 * out + climb + Math.abs(to - from)
        if (length >= this.bestCost) break
        this.tries++
        const met =
          this.metAlong(rowOfS, s.x, from) + this.metAlong(rowOfT, to, t.x) + this.metUpright(columnOfS, s.y, y) + this.metUpright(columnOfT, y, t.y) + this.metAlong(areas, from, to)
        this.keep(length + met * BOX_MET_COST, sides, () => [s, at(from, s.y), at(from, y), at(to, y), at(to, t.y), t])
      }
    }
  }

  public lanesNearestFirst(from: number, to: number): Lane[] {
    return this.ground.lanes.map((y) => ({ y, climb: Math.abs(y - from) + Math.abs(y - to), areas: this.rowAt(y) })).sort((p, q) => p.climb - q.climb)
  }

  private keep(unshared: number, sides: Sides, cornersOf: () => Corners): void {
    if (unshared >= this.bestCost) return
    const corners = cornersOf()
    const enoughToLose = (this.bestCost - unshared) / SHARED_STRETCH_COST
    const cost = unshared + this.ground.inUse.countShared(corners, enoughToLose) * SHARED_STRETCH_COST
    if (cost >= this.bestCost) return
    this.bestCost = cost
    this.best = { corners, sides }
  }

  private metAlong(areas: readonly number[], fromX: number, toX: number): number {
    let met = 0
    for (const index of areas) {
      const { left, right } = this.ground.areas[index]!
      if (isBetween(left, right, fromX, toX)) met += this.countOnce(index)
    }
    return met
  }

  private metUpright(areas: readonly number[], fromY: number, toY: number): number {
    let met = 0
    for (const index of areas) {
      const { top, bottom } = this.ground.areas[index]!
      if (isBetween(top, bottom, fromY, toY)) met += this.countOnce(index)
    }
    return met
  }

  private countOnce(area: number): 0 | 1 {
    if (this.lastMet[area] === this.tries) return 0
    this.lastMet[area] = this.tries
    return 1
  }

  private rowAt(y: number): number[] {
    return this.indexesWhere(({ top, bottom }) => y > top && y < bottom)
  }

  private columnAt(x: number): number[] {
    return this.indexesWhere(({ left, right }) => x > left && x < right)
  }

  private indexesWhere(isInside: (area: Edges) => boolean): number[] {
    const indexes: number[] = []
    this.ground.areas.forEach((area, i) => {
      if (isInside(area)) indexes.push(i)
    })
    return indexes
  }
}
