// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import type { Board } from '@shared/protocol'
import { boardItemByNumber } from '@shared/board/board-read'
import { SplitLayout } from '../lib/placement/ListLayout'
import { isEditableTarget } from '../lib/keyboard'
import { useEscape } from '../lib/overlay/escape'
import { NO_BOARD_FILTER, boardFilterHasText, boardFilterOn } from './board-filter'
import { useBoard, useBoardHost } from './board-host'
import { useBoardFilter, useBoardLayout, useNarrowBoard } from './board-layout'
import { boardShown } from './board-rows'
import { BoardArea } from './BoardArea'
import { BoardColumns } from './BoardColumns'
import { BoardDragGhost } from './BoardDragGhost'
import { BoardFinder, BoardNotice } from './BoardFinder'
import { BoardForms } from './BoardForms'
import { BoardClosedList, BoardList } from './BoardList'
import { BoardEmpty, BoardNone } from './BoardNone'
import { BoardOff } from './BoardOff'
import { boardHoldsFocus, openBoardSearch } from './BoardSearch'
import { BoardTopicIntro } from './BoardTopicIntro'
import { BoardItemView } from './item/BoardItemView'
import { useBoardDrag, type BoardDrag } from './useBoardDrag'
import type { BoardFrame } from './useBoardFrame'

function Wide({ board, drag }: { board: Board; drag: BoardDrag }) {
  const filter = useBoardFilter(board)
  const shown = boardShown(board, filter)
  return (
    <>
      <BoardTopicIntro board={board} />
      <BoardArea board={board} shape="columns" shown={shown}>
        {filter.closed ? (
          <BoardClosedList board={board} drag={drag} />
        ) : shown.items.length ? (
          <BoardColumns board={board} shown={shown} drag={drag} />
        ) : (
          <BoardNone board={board} />
        )}
      </BoardArea>
    </>
  )
}

function useBoardEscape(board: Board, root: React.RefObject<HTMLElement | null>): void {
  const s = useBoardHost().store.getState
  const { searching, setSearching, closeItem } = useBoardLayout()
  const narrow = useNarrowBoard(board)
  const back = (): boolean => {
    const { boardItemOpen, boardFilter } = s()
    if (!boardHoldsFocus(root.current)) return false
    if (boardItemOpen !== null) closeItem()
    else if (searching || boardFilterHasText(boardFilter)) {
      narrow({ query: '' })
      setSearching(false)
    } else if (boardFilter.closed || boardFilterOn(boardFilter)) narrow(NO_BOARD_FILTER)
    else return false
    return true
  }
  useEscape(true, back, true)
}

function InUse({ board, frame: { stop, slide } }: { board: Board; frame: BoardFrame }) {
  const ref = useRef<HTMLDivElement>(null)
  const drag = useBoardDrag(board)
  const { columns, setSearching } = useBoardLayout()
  const open = useBoard((s) => s.boardItemOpen)
  const item = open === null ? undefined : boardItemByNumber(board, open)
  const alone = !!item && !stop.beside
  useBoardEscape(board, ref)
  const slash = (e: KeyboardEvent): void => {
    if (e.key !== '/' || e.defaultPrevented || alone || isEditableTarget(e.target) || e.metaKey || e.ctrlKey || e.altKey) return
    e.preventDefault()
    openBoardSearch(setSearching)
  }
  const list = columns ? <Wide board={board} drag={drag} /> : <BoardList board={board} drag={drag} />
  return (
    <div ref={ref} className="bd-body" tabIndex={-1} onKeyDown={slash}>
      <BoardNotice />
      {!alone && <BoardFinder board={board} />}
      <SplitLayout tool="board" stop={stop} list={list} item={item ? <BoardItemView key={item.number} board={board} item={item} beside={stop.beside} /> : null} />
      {slide}
      {drag.item && <BoardDragGhost board={board} item={drag.item} drag={drag} />}
    </div>
  )
}

export function BoardRoot({ board, frame }: { board: Board | null; frame: BoardFrame }) {
  const { setRoot } = frame
  let body: ReactNode = null
  if (board && !board.on) body = <BoardOff />
  else if (board)
    body = (
      <>
        {board.items.length ? (
          <InUse board={board} frame={frame} />
        ) : (
          <>
            <BoardNotice />
            <BoardEmpty />
          </>
        )}
        <BoardForms board={board} />
      </>
    )
  return (
    <div ref={setRoot} className="bd-root">
      {body}
    </div>
  )
}

