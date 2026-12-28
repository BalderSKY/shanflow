// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { BOARD_MARK_BOX, boardMarkDrawing, type BoardMark } from './board-mark'

export function BoardStatusMark({ mark, live = false }: { mark: BoardMark; live?: boolean | undefined }) {
  const { d, ink, width } = boardMarkDrawing(mark, live)
  return (
    <svg className="bd-mark" viewBox={BOARD_MARK_BOX} aria-hidden="true" style={{ stroke: ink, strokeWidth: width }}>
      <path d={d} />
    </svg>
  )
}
