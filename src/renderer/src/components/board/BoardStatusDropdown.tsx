// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useRef, useState } from 'react'
import type { Board, BoardListView } from '@shared/protocol'
import type { MessageKey } from '@shared/i18n'
import { useT } from '../../i18n'
import { RailMenu, type MenuPos } from '../sidebar/RailMenu'
import { Tick } from '../sidebar/menu-glyphs'
import { formAt } from './board-act'
import { boardStatusCounts, type BoardView } from './board-counts'
import { BOARD_STATUS_FILTERS, boardClosedMatching, boardItemsShown, type BoardStatusFilter } from './board-filter'
import { useBoard } from './board-host'
import { useBoardFilter, useBoardLayout, useBoardTree, useNarrowBoard } from './board-layout'
import { BoardHeadGlyph } from './BoardGlyphs'

const nameOf = (view: BoardView): MessageKey => (view === 'open' || view === 'closed' ? `board.view.${view}` : `board.status.${view}`)

export const statusInk = (status: BoardStatusFilter | null): string => (status ? ` ink-${status}` : '')

interface ChoicesProps {
  board: Board
  onClose: () => void
}

function Views({ board, onClose }: ChoicesProps) {
  const t = useT()
  const filter = useBoardFilter(board)
  const narrow = useNarrowBoard(board)
  const counts = boardStatusCounts(board, filter)
  const closed = boardClosedMatching(board, filter)
  const done = closed.filter((i) => i.closed!.kind === 'done').length
  const choice = (view: BoardView) => {
    const status = BOARD_STATUS_FILTERS.find((s) => s === view) ?? null
    const on = filter.status === status && filter.closed === (view === 'closed')
    return (
      <button
        key={view}
        role="menuitemradio"
        aria-checked={on}
        className={statusInk(status)}
        data-tip={view === 'closed' ? t('board.closed.tip', { done, cancelled: closed.length - done }) : undefined}
        onClick={() => {
          onClose()
          narrow({ status, closed: view === 'closed' })
        }}
      >
        <span className="bd-mname">{t(nameOf(view))}</span>
        <span className="bd-mnum">{counts[view]}</span>
        <Tick on={on} held />
      </button>
    )
  }
  return (
    <>
      {choice('open')}
      <div className="bd-mparts" role="group" aria-label={t('board.view.open')}>
        {BOARD_STATUS_FILTERS.map(choice)}
      </div>
      {choice('closed')}
    </>
  )
}

function Grouping({ board, onClose }: ChoicesProps) {
  const t = useT()
  const actOnBoard = useBoard((s) => s.actOnBoard)
  const { by, groups, foldable } = useBoardTree(board)
  const someOpen = groups.some((g) => g.open && g.items.length > 0)
  const show = (view: Partial<BoardListView>) => () => {
    onClose()
    void actOnBoard({ op: 'show_list', ...view })
  }
  const choice = (value: BoardListView['by']) => (
    <button role="menuitemradio" aria-checked={by === value} onClick={show({ by: value })}>
      <span className="bd-mname">{t(`board.list.${value}`)}</span>
      <Tick on={by === value} />
    </button>
  )
  return (
    <>
      {board.topics.length > 0 && (
        <>
          <div className="rail-div" />
          <div className="bd-mlabel">{t('chrome.search.groupBy')}</div>
          {choice('topics')}
          {choice('stages')}
        </>
      )}
      {foldable && (
        <>
          <div className="rail-div" />
          <button onClick={show({ heads: Object.fromEntries(groups.map((g) => [g.key, !someOpen])) })}>{t(someOpen ? 'board.list.collapseAll' : 'board.list.expandAll')}</button>
        </>
      )}
    </>
  )
}

export function BoardStatusDropdown({ board }: { board: Board }) {
  const t = useT()
  const filter = useBoardFilter(board)
  const { columns } = useBoardLayout()
  const ref = useRef<HTMLButtonElement>(null)
  const [pos, setPos] = useState<MenuPos | null>(null)
  const { status } = filter
  const close = (): void => setPos(null)
  return (
    <>
      <button
        ref={ref}
        className={`bd-act bd-mode${filter.closed ? '' : statusInk(status)}`}
        aria-haspopup="menu"
        aria-expanded={pos !== null}
        onClick={(e) => setPos(pos ? null : formAt(e.currentTarget, e.detail === 0))}
      >
        {t(nameOf(filter.closed ? 'closed' : (status ?? 'open')))} {boardItemsShown(board, filter).length}
        <BoardHeadGlyph kind="chevron" />
      </button>
      {pos && (
        <RailMenu pos={pos} onClose={close} alsoInside={[ref]} className="ctx-menu bd-menu bd-modes">
          <Views board={board} onClose={close} />
          {!columns && !filter.closed && <Grouping board={board} onClose={close} />}
        </RailMenu>
      )}
    </>
  )
}
