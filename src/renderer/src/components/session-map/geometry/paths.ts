// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { at, distance, type Point } from './shapes'

export type PathShape = 'sweep' | 'loop' | 'track'

export interface PathRun {
  readonly shape: PathShape
  readonly points: readonly Point[]
  readonly middle: Point
}

export interface MapPath extends PathRun {
  readonly d: string
}

export interface PathSketch extends PathRun {
  draw(): string
}

const CURVE_SAMPLES = 24
const SAMPLE_EVERY = 14
const LEVEL_END = 178
const LEVEL_SHARE = 0.52
const CURVE_PULL = 0.62
const CORNER_RADIUS = 22

const coord = (value: number): number => Math.round(value * 10) / 10
const xy = (p: Point): string => `${coord(p.x)} ${coord(p.y)}`

function samplesBetween(p: Point, q: Point): Point[] {
  const count = Math.max(1, Math.ceil(distance(p, q) / SAMPLE_EVERY))
  const samples: Point[] = []
  for (let i = 1; i <= count; i++) samples.push(at(p.x + ((q.x - p.x) * i) / count, p.y + ((q.y - p.y) * i) / count))
  return samples
}

export const pathLength = (points: readonly Point[]): number => points.reduce((sum, p, i) => sum + (i ? distance(points[i - 1]!, p) : 0), 0)

const CURVE_WEIGHTS = Array.from({ length: CURVE_SAMPLES }, (_, i) => {
  const u = (i + 1) / CURVE_SAMPLES
  const v = 1 - u
  return [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u] as const
})

function cubic(p: Point, q: Point, r: Point, t: Point): Pick<PathSketch, 'draw' | 'points'> {
  const points = CURVE_WEIGHTS.map(([a, b, c, d]) => at(a * p.x + b * q.x + c * r.x + d * t.x, a * p.y + b * q.y + c * r.y + d * t.y))
  return { draw: () => `C${xy(q)} ${xy(r)} ${xy(t)}`, points }
}

export function sweepPath(s: Point, t: Point, before = 0, after = 0): PathSketch {
  const way = Math.sign(t.x - s.x) || 1
  const across = Math.abs(t.x - s.x)
  const lead = across * before
  const tail = after ? across * after : Math.min(LEVEL_END, across * LEVEL_SHARE)
  const from = at(s.x + lead * way, s.y)
  const to = at(t.x - tail * way, t.y)
  const pull = (across - tail - lead) * CURVE_PULL * way
  const curve = cubic(from, at(from.x + pull, s.y), at(to.x - pull, t.y), to)
  return {
    shape: 'sweep',
    draw: () => `M${xy(s)} H${coord(from.x)} ${curve.draw()} H${coord(t.x)}`,
    points: [s, ...(lead ? samplesBetween(s, from) : []), ...curve.points, ...samplesBetween(to, t)],
    middle: lead > tail ? at(s.x + (way * lead) / 2, s.y) : at(t.x - (way * tail) / 2, t.y)
  }
}

export function loopPath(s: Point, t: Point, side: number, extra: number): PathSketch {
  const outermost = side > 0 ? Math.max(s.x, t.x) : Math.min(s.x, t.x)
  const x = outermost + side * (26 + Math.abs(t.y - s.y) * 0.45 + extra)
  const half = (t.y - s.y) / 2
  const middle = at(x, s.y + half)
  const out = cubic(s, at(s.x + (x - s.x) * 0.58, s.y), at(x, middle.y - half * 0.55), middle)
  const back = cubic(middle, at(x, middle.y + half * 0.55), at(t.x + (x - t.x) * 0.58, t.y), t)
  return { shape: 'loop', draw: () => `M${xy(s)} ${out.draw()} ${back.draw()}`, points: [s, ...out.points, ...back.points], middle }
}

const stepTowards = (p: Point, q: Point, by: number): Point => {
  const share = by / (distance(p, q) || 1)
  return at(p.x + (q.x - p.x) * share, p.y + (q.y - p.y) * share)
}

const roundedCorner = (before: Point, corner: Point, after: Point): string => {
  const radius = Math.min(CORNER_RADIUS, distance(before, corner) / 2, distance(corner, after) / 2)
  return `L${xy(stepTowards(corner, before, radius))} Q${xy(corner)} ${xy(stepTowards(corner, after, radius))}`
}

export function trackPath(corners: readonly Point[]): PathSketch {
  const start = corners[0]!
  const end = corners.at(-1)!
  const stretches = corners.slice(1).map((to, i) => [corners[i]!, to] as const)
  const [p, q] = stretches.reduce((longest, stretch) => (distance(...stretch) > distance(...longest) ? stretch : longest))
  return {
    shape: 'track',
    draw: () => [`M${xy(start)}`, ...corners.slice(1, -1).map((corner, i) => roundedCorner(corners[i]!, corner, corners[i + 2]!)), `L${xy(end)}`].join(' '),
    points: [start, ...stretches.flatMap(([from, to]) => samplesBetween(from, to))],
    middle: at((p.x + q.x) / 2, (p.y + q.y) / 2)
  }
}
