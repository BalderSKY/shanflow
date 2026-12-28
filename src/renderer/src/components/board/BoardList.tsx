// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Board } from '@shared/protocol'
import { useT } from '../../i18n'
import { boardClosedMatching, boardItemsShown } from './board-filter'
import { useBoardFilter, useBoardTree } from './board-layout'
import { BoardArea } from './BoardArea'
import { BoardDragGhost } from './BoardDragGhost'
import { BoardReviewCount } from './BoardReviewCount'
import { BoardNone } from './BoardNone'
import { BoardPicked } from './BoardPicked'
import { BoardRowList } from './BoardRowList'
import { BoardStatusDropdown } from './BoardStatusDropdown'
import { BoardTopicIntro } from './BoardTopicIntro'
import { BoardTree } from './BoardTree'
import { useBoardDrag, type BoardDrag } from './useBoardDrag'

export function BoardClosedList({ board, drag }: { board: Board; drag: BoardDrag }) {
  const filter = useBoardFilter(board)
  const items = boardClosedMatching(board, filter)
  if (!items.length) return <BoardNone board={board} />
  return (
    <div className="bd-tree flat closed">
      <BoardRowList board={board} items={items} names={{ stage: true, topic: !filter.topicId }} drag={drag} />
    </div>
  )
}

function Rows({ board, drag }: { board: Board; drag: BoardDrag }) {
  const { closed } = useBoardFilter(board)
  const tree = useBoardTree(board)
  if (closed) return <BoardClosedList board={board} drag={drag} />
  return tree.groups.some((g) => g.items.length) ? <BoardTree board={board} tree={tree} drag={drag} /> : <BoardNone board={board} />
}

export function BoardList({ board, drag }: { board: Board; drag: BoardDrag }) {
  return (
    <div className="bd-list">
      <div className="bd-bar">
        <BoardStatusDropdown board={board} />
        <BoardReviewCount board={board} />
      </div>
      <BoardPicked board={board} />
      <BoardArea board={board} shape="list">
        <BoardTopicIntro board={board} />
        <Rows board={board} drag={drag} />
      </BoardArea>
    </div>
  )
}

export function BoardPeek({ board }: { board: Board }) {
  const t = useT()
  const filter = useBoardFilter(board)
  const drag = useBoardDrag(board)
  const { status } = filter
  const view = t(filter.closed ? 'board.view.closed' : status ? `board.status.${status}` : 'board.view.open')
  return (
    <div className="bd-list">
      <div className="bd-peekline">
        {view} {boardItemsShown(board, filter).length}
      </div>
      <BoardArea board={board} shape="list">
        <Rows board={board} drag={drag} />
      </BoardArea>
      {drag.item && <BoardDragGhost board={board} item={drag.item} drag={drag} />}
    </div>
  )
}
