// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { MapBoxRect } from './obstacles'
import type { RoutedLine } from './routes'
import { distance, extentOf, isWithin, overlaps, type Point, type Rect } from './shapes'

export type LabelLayout = 'stack' | 'right' | 'left'

export interface LabelWords {
  readonly text: string
  readonly arrow: '→' | '←' | '↑' | '↓'
}

export interface LineLabel extends Point {
  readonly count: string
  readonly words: readonly LabelWords[]
  readonly layout: LabelLayout
  readonly rects: readonly Rect[]
}

export interface LabelText {
  countOf(line: RoutedLine): string
  widthOf(text: string): number
}

const COUNT_HEIGHT = 20
const WORDS_HEIGHT = 18
const COUNT_PADDING = 12
const WORDS_PADDING = 24
const ACROSS_WORDS_MAX = 208
const DOWN_WORDS_MAX = 252
const SPOTS = [0.3, 0.36, 0.42, 0.46, 0.5, 0.54, 0.58, 0.64, 0.7, 0.74, 0.78]
const LAYOUT_COST = { across: { stack: 0, right: 3, left: 3 }, down: { stack: 3, right: 0, left: 2 } } as const
const ON_LABEL_COST = 40
const ON_BOX_COST = 60
const ON_GUIDELINE_COST = 5
const ON_PLAIN_LINE_COST = 2
const AWAY_COST = 0.04

interface LabelSize {
  readonly count: number
  readonly words: number
  readonly lines: number
}

interface Surroundings {
  readonly boxes: readonly MapBoxRect[]
  readonly placed: Rect[]
  readonly others: readonly { readonly line: RoutedLine; readonly extent: Rect; readonly cost: number }[]
}

function labelRects(layout: LabelLayout, { x, y }: Point, { count, words, lines }: LabelSize): Rect[] {
  const middle = { x, y, w: count, h: COUNT_HEIGHT }
  if (!lines) return [middle]
  if (layout === 'stack') return [middle, ...Array.from({ length: lines }, (_, i) => ({ x, y: y + (i ? 20 : -20), w: words, h: WORDS_HEIGHT }))]
  const beside = (count + words) / 2 + 2
  return [middle, { x: x + (layout === 'right' ? beside : -beside), y, w: words, h: WORDS_HEIGHT * lines }]
}

function coveringCost(rect: Rect, line: RoutedLine, { boxes, placed, others }: Surroundings): number {
  let cost = 0
  for (const label of placed) if (overlaps(rect, label, 2, 0)) cost += ON_LABEL_COST
  for (const box of boxes) if (overlaps(rect, box, 2, 0)) cost += ON_BOX_COST
  for (const other of others) if (other.line !== line && overlaps(rect, other.extent, 1, 1) && other.line.path.points.some((p) => isWithin(p, rect, 1))) cost += other.cost
  return cost
}

function wordsOf({ pair, path }: RoutedLine, boxes: ReadonlyMap<string, MapBoxRect>): LabelWords[] {
  return pair.guidelines.map(({ from, to, words }) => {
    const [start, end] = [boxes.get(from)!, boxes.get(to)!]
    if (path.shape === 'loop') return { text: words, arrow: end.y >= start.y ? '↓' : '↑' }
    return { text: words, arrow: end.x >= start.x ? '→' : '←' }
  })
}

function placeLabel(line: RoutedLine, words: readonly LabelWords[], text: LabelText, around: Surroundings): LineLabel {
  const { shape, points, middle } = line.path
  const run = shape === 'loop' ? 'down' : 'across'
  const longest = run === 'down' ? DOWN_WORDS_MAX : ACROSS_WORDS_MAX
  const count = text.countOf(line)
  const size = {
    count: text.widthOf(count) + COUNT_PADDING,
    words: Math.max(0, ...words.map((said) => Math.min(longest, text.widthOf(said.text) + WORDS_PADDING))),
    lines: words.length
  }
  const layouts: readonly LabelLayout[] = words.length ? ['stack', 'right', 'left'] : ['stack']
  const spots = [middle, ...SPOTS.map((share) => points[Math.round((points.length - 1) * share)]!)]
  let best: LineLabel | undefined
  let lowest = Infinity
  for (const { layout, spot } of layouts.flatMap((layout) => spots.map((spot) => ({ layout, spot })))) {
    const rects = labelRects(layout, spot, size)
    let cost = distance(spot, middle) * AWAY_COST + LAYOUT_COST[run][layout]
    for (const rect of rects) if (cost < lowest) cost += coveringCost(rect, line, around)
    if (cost >= lowest) continue
    lowest = cost
    best = { x: spot.x, y: spot.y, count, words, layout, rects }
  }
  return best!
}

export function placeLabels(lines: readonly RoutedLine[], boxes: readonly MapBoxRect[], text: LabelText): LineLabel[] {
  const byId = new Map(boxes.map((box) => [box.id, box]))
  const isPlain = (line: RoutedLine): boolean => line.pair.kind === 'plain'
  const others = lines.map((line) => ({ line, extent: extentOf(line.path.points), cost: isPlain(line) ? ON_PLAIN_LINE_COST : ON_GUIDELINE_COST }))
  const around: Surroundings = { boxes, placed: [], others }
  const labels = new Map<RoutedLine, LineLabel>()
  const firstChoice = lines.toSorted((p, q) => Number(isPlain(p)) - Number(isPlain(q)) || (q.pair.messages ?? 0) - (p.pair.messages ?? 0))
  for (const line of firstChoice) {
    const label = placeLabel(line, wordsOf(line, byId), text, around)
    around.placed.push(...label.rects)
    labels.set(line, label)
  }
  return lines.map((line) => labels.get(line)!)
}
