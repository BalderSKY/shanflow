// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { boxesMetByCurve, keepOffAreas, type Corners, type MapBoxRect } from './obstacles'
import { loopPath, pathLength, sweepPath, trackPath, type PathSketch } from './paths'
import { at, type Edges, type Point } from './shapes'
import type { StretchesInUse } from './stretches'
import { BOX_MET_COST, TrackSearch } from './track-search'

export type Side = 1 | -1
export type Sides = readonly [Side, Side]

export interface RouteEnd {
  readonly box: MapBoxRect
  readonly arrow: boolean
}

export interface RoutePorts {
  readonly sides: Sides
  readonly shifts: readonly [number, number]
}

export interface ChosenRoute {
  readonly path: PathSketch
  readonly sides: Sides
  readonly corners?: Corners | undefined
}

export interface RouteGround {
  readonly boxes: readonly MapBoxRect[]
  readonly lanes: readonly number[]
  readonly inUse: StretchesInUse
}

const FACING_GAP = 64
const ARROW_ROOM = 8
const SIDES: readonly Side[] = [1, -1]

export const lanesAround = (boxes: readonly MapBoxRect[]): number[] => [
  ...new Set(boxes.flatMap((box) => [24, 36, 48].flatMap((gap) => [box.y - box.h / 2 - gap, box.y + box.h / 2 + gap])))
]

class RouteChoice {
  private best: ChosenRoute | undefined
  private bestCost = Infinity
  private readonly toB: Side
  private readonly isFacing: boolean
  private readonly areas: Edges[]

  public constructor(
    private readonly ends: readonly [RouteEnd, RouteEnd],
    private readonly ground: RouteGround,
    private readonly ports: RoutePorts | undefined
  ) {
    const [a, b] = [ends[0].box, ends[1].box]
    this.toB = b.x < a.x ? -1 : 1
    this.isFacing = Math.abs(b.x - a.x) > (a.w + b.w) / 2 + FACING_GAP
    this.areas = keepOffAreas(ground.boxes, [a.id, b.id])
  }

  public choose(): ChosenRoute {
    const isPlainClear = this.isFacing ? this.offerSweep(0, 0, 0) : this.offerLoop(1, 0, 0)
    if (isPlainClear || (this.isFacing && this.offerBentSweeps())) return this.best!
    for (const side of SIDES) for (const extra of [0, 60, 130]) this.offerLoop(side, extra, (this.isFacing ? 460 : 160) + extra)
    this.offerTracks()
    return this.best!
  }

  private offerBentSweeps(): boolean {
    let isClear = false
    for (const before of [0, 0.2, 0.4, 0.55, 0.7]) {
      for (const after of [0.08, 0.2, 0.35, 0.5, 0.65]) {
        if (before + after < 0.86 && this.offerSweep(before, after, 40 + before * 60)) isClear = true
      }
    }
    return isClear
  }

  private offerSweep(before: number, after: number, cost: number): boolean {
    const back: Side = this.toB === 1 ? -1 : 1
    const fromB = this.ends[1].box.hub
    return this.offerCurve([this.toB, back], cost, (s, t) => (fromB ? sweepPath(t, s, before, after) : sweepPath(s, t, before, after)))
  }

  private offerLoop(side: Side, extra: number, cost: number): boolean {
    return this.offerCurve([side, side], cost, (s, t) => loopPath(s, t, side, extra))
  }

  private offerCurve(sides: Sides, cost: number, build: (s: Point, t: Point) => PathSketch): boolean {
    if (!this.isAllowed(sides)) return false
    const path = build(this.portAt(0, sides), this.portAt(1, sides))
    const met = boxesMetByCurve(path.points, this.areas)
    this.keepCheapest(cost + pathLength(path.points) + met * BOX_MET_COST, () => ({ path, sides }))
    return met === 0
  }

  private offerTracks(): void {
    const search = new TrackSearch({ areas: this.areas, lanes: this.ground.lanes, inUse: this.ground.inUse }, this.bestCost)
    const lanes = search.lanesNearestFirst(this.portAt(0, [1, 1]).y, this.portAt(1, [1, 1]).y)
    const back: Side = this.toB === 1 ? -1 : 1
    for (const sides of [[this.toB, back], [1, 1], [-1, -1], [back, this.toB]] as const) {
      if (!this.isAllowed(sides)) continue
      const isAcross = sides[0] === this.toB && sides[1] === back
      const ends = { s: this.portAt(0, sides), t: this.portAt(1, sides), sides }
      if (isAcross) search.tryAcross(ends, 120)
      search.tryLanes(ends, lanes, this.isFacing && !isAcross ? 540 : 240)
    }
    if (search.found) this.best = { ...search.found, path: trackPath(search.found.corners) }
  }

  private keepCheapest(cost: number, route: () => ChosenRoute): void {
    if (cost >= this.bestCost) return
    this.bestCost = cost
    this.best = route()
  }

  private isAllowed(sides: Sides): boolean {
    return !this.ports || (this.ports.sides[0] === sides[0] && this.ports.sides[1] === sides[1])
  }

  private portAt(end: 0 | 1, sides: Sides): Point {
    const { box, arrow } = this.ends[end]
    return at(box.x + sides[end] * (box.w / 2 + (arrow ? ARROW_ROOM : 0)), box.y + (this.ports?.shifts[end] ?? 0))
  }
}

export const chooseRoute = (ends: readonly [RouteEnd, RouteEnd], ground: RouteGround, ports?: RoutePorts): ChosenRoute => new RouteChoice(ends, ground, ports).choose()
