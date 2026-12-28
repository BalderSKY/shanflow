// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { MapLine } from '../geometry/map-lines'
import type { Tone } from './fading'

export interface LineProps {
  readonly line: MapLine
  readonly tone: Tone
}

export const isSameLine = ({ line: p, tone }: LineProps, { line: q, tone: toneNow }: LineProps): boolean =>
  tone === toneNow && p.pair === q.pair && p.path.d === q.path.d && p.label.x === q.label.x && p.label.y === q.label.y && p.label.layout === q.label.layout && p.label.count === q.label.count
