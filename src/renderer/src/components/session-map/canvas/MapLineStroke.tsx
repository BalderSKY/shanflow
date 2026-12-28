// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { memo, type CSSProperties } from 'react'
import type { LineEnd } from '../geometry/routes'
import { arrowheadPath, dashOf, endDot, isQuiet, lineWeight } from '../geometry/strokes'
import { cx } from '../../controls/Button'
import { isSameLine, type LineProps } from './same-line'

interface StrokeProps extends LineProps {
  readonly busiest: number
}

const End = ({ end }: { end: LineEnd }) => (end.arrow ? <path className="end" d={arrowheadPath(end)} /> : <circle className="end" {...endDot(end)} />)

export const MapLineStroke = memo(
  function MapLineStroke({ line: { pair, path, ends }, busiest, tone }: StrokeProps) {
    const weight = { '--w': `${lineWeight(pair.messages, busiest).toFixed(2)}px` } as CSSProperties
    return (
      <g className={cx('smap-line', pair.kind, isQuiet(pair) && 'quiet', tone)} data-line={pair.id} style={weight}>
        <path className="cross" d={path.d} />
        <path className="trace" d={path.d} strokeDasharray={dashOf(pair.kind)} />
        <End end={ends[0]} />
        <End end={ends[1]} />
        <path className="hit" d={path.d} />
      </g>
    )
  },
  (was, now) => was.busiest === now.busiest && isSameLine(was, now)
)
