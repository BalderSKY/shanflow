// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { MapPair } from '@shared/session-map/map-pairs'
import type { MapBoxRect } from './obstacles'
import type { MapPath, PathShape } from './paths'
import { chooseRoute, lanesAround, type ChosenRoute, type RouteEnd, type RoutePorts, type Side } from './route-choice'
import type { Point } from './shapes'
import { StretchesInUse } from './stretches'

export interface LineEnd extends Point {
  readonly side: Side
  readonly arrow: boolean
}

export interface RoutedLine {
  readonly pair: MapPair
  readonly path: MapPath
  readonly ends: readonly [LineEnd, LineEnd]
}

interface PortClaim {
  readonly line: number
  readonly end: 0 | 1
  readonly box: MapBoxRect
  readonly rank: number
}

const PORT_GAP = 10
const PORT_MARGIN = 18

const routeAll = (ends: readonly (readonly [RouteEnd, RouteEnd])[], boxes: readonly MapBoxRect[], ports?: readonly RoutePorts[]): ChosenRoute[] => {
  const ground = { boxes, lanes: lanesAround(boxes), inUse: new StretchesInUse() }
  return ends.map((pairEnds, i) => {
    const route = chooseRoute(pairEnds, ground, ports?.[i])
    if (route.corners) ground.inUse.add(route.corners)
    return route
  })
}

function rankAlongEdge(shape: PathShape, down: number): number {
  if (shape !== 'loop') return 5000 + down / 10
  return down < 0 ? 1 / down : 10_000 + 1 / (down + 1)
}

function spreadPorts(ends: readonly (readonly [RouteEnd, RouteEnd])[], routes: readonly ChosenRoute[]): RoutePorts[] {
  const edges = new Map<string, PortClaim[]>()
  routes.forEach((route, line) => {
    for (const end of [0, 1] as const) {
      const { box } = ends[line]![end]
      const other = ends[line]![end ? 0 : 1].box
      const edge = `${box.id}:${route.sides[end]}`
      edges.set(edge, [...(edges.get(edge) ?? []), { line, end, box, rank: rankAlongEdge(route.path.shape, other.y - box.y) }])
    }
  })
  const shifts = routes.map((): [number, number] => [0, 0])
  for (const claims of edges.values()) {
    const gap = Math.min(PORT_GAP, (claims[0]!.box.h - PORT_MARGIN) / Math.max(1, claims.length - 1))
    claims.sort((p, q) => p.rank - q.rank).forEach(({ line, end }, i) => (shifts[line]![end] = (i - (claims.length - 1) / 2) * gap))
  }
  return routes.map((route, line) => ({ sides: route.sides, shifts: shifts[line]! }))
}

const lineEnd = ({ box, arrow }: RouteEnd, side: Side, shift: number): LineEnd => ({ x: box.x + (side * box.w) / 2, y: box.y + shift, side, arrow })

export function routeLines(pairs: readonly MapPair[], boxes: readonly MapBoxRect[]): RoutedLine[] {
  const byId = new Map(boxes.map((box) => [box.id, box]))
  const ends = pairs.map((pair): readonly [RouteEnd, RouteEnd] => [
    { box: byId.get(pair.a)!, arrow: pair.arrowAtA },
    { box: byId.get(pair.b)!, arrow: pair.arrowAtB }
  ])
  const ports = spreadPorts(ends, routeAll(ends, boxes))
  return routeAll(ends, boxes, ports).map(({ path: { shape, points, middle, draw } }, i) => {
    const { sides, shifts } = ports[i]!
    return { pair: pairs[i]!, path: { shape, points, middle, d: draw() }, ends: [lineEnd(ends[i]![0], sides[0], shifts[0]), lineEnd(ends[i]![1], sides[1], shifts[1])] }
  })
}
