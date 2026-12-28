// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { MapPair } from '@shared/session-map/map-pairs'
import { placeLabels, type LabelText, type LineLabel } from './labels'
import type { MapBoxRect } from './obstacles'
import { routeLines, type RoutedLine } from './routes'
import { boundsOf, extentOf, type Rect } from './shapes'

export interface MapLine extends RoutedLine {
  readonly label: LineLabel
}

export function drawLines(pairs: readonly MapPair[], boxes: readonly MapBoxRect[], text: LabelText): MapLine[] {
  const routed = routeLines(pairs, boxes)
  const labels = placeLabels(routed, boxes, text)
  return routed.map((line, i) => ({ ...line, label: labels[i]! }))
}

export const lineBounds = ({ path, label }: MapLine): Rect => boundsOf([extentOf(path.points), ...label.rects])

export const drawnBounds = (boxes: readonly Rect[], lines: readonly MapLine[]): Rect => boundsOf([...boxes, ...lines.map(lineBounds)])
