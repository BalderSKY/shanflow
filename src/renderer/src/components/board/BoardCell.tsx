// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useRef } from 'react'
import type { Board } from '@shared/protocol'
import { cx } from '../controls/Button'
import type { BoardStageGroup } from './board-cards'
import { BoardCard } from './BoardCard'
import { dropLight, dropLine, type BoardDrag } from './useBoardDrag'
import { useCardWindow } from './useCardWindow'

export interface BoardCellProps {
  board: Board
  group: BoardStageGroup
  drag: BoardDrag
  topicId: string | null | undefined
}

export function BoardCell({ board, group: { stage, items }, drag, topicId }: BoardCellProps) {
  const ref = useRef<HTMLDivElement>(null)
  const win = useCardWindow(ref, items.length)
  const place = { stageId: stage.id, topicId }
  return (
    <div ref={ref} className={cx('bd-cell', dropLight(drag, place))} data-stage={stage.id} {...drag.cards(place, items, win.first)}>
      {win.padTop > 0 && <div className="bd-pad" style={{ height: win.padTop }} />}
      {items.slice(win.first, win.end).map((item) => (
        <BoardCard key={item.number} board={board} item={item} dragging={drag.item?.number === item.number} line={dropLine(drag, item)} onDragStart={drag.start} />
      ))}
      {win.padBottom > 0 && <div className="bd-pad" style={{ height: win.padBottom }} />}
    </div>
  )
}
