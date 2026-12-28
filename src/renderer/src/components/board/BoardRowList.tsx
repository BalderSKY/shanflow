// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useRef } from 'react'
import type { Board, BoardItem } from '@shared/protocol'
import { useBoard } from './board-host'
import { BoardRow } from './BoardCard'
import { dropLine, type BoardDrag } from './useBoardDrag'
import { useCardWindow } from './useCardWindow'

export const ROW_GUESS = 40

export interface BoardRowListProps {
  board: Board
  items: BoardItem[]
  names: { stage: boolean; topic: boolean }
  drag: BoardDrag
}

export function BoardRowList({ board, items, names, drag }: BoardRowListProps) {
  const ref = useRef<HTMLDivElement>(null)
  const open = useBoard((s) => s.boardItemOpen)
  const win = useCardWindow(ref, items.length, ROW_GUESS)
  return (
    <div ref={ref} className="bd-rows">
      {win.padTop > 0 && <div className="bd-pad" style={{ height: win.padTop }} />}
      {items.slice(win.first, win.end).map((item) => (
        <BoardRow
          key={item.number}
          board={board}
          item={item}
          selected={open === item.number}
          stage={names.stage}
          topic={names.topic}
          dragging={drag.item?.number === item.number}
          line={dropLine(drag, item)}
          onDragStart={drag.start}
        />
      ))}
      {win.padBottom > 0 && <div className="bd-pad" style={{ height: win.padBottom }} />}
    </div>
  )
}
