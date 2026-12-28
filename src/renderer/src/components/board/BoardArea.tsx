// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { Board } from '@shared/protocol'
import { boardItemByNumber } from '@shared/board/board-read'
import { docZoom } from '../../fontScale'
import type { MenuPos } from '../sidebar/RailMenu'
import type { BoardShape } from './board-cards'
import { boardClosedMatching, type BoardFilter } from './board-filter'
import { useBoard, useBoardHost } from './board-host'
import { onBoardKey } from './board-keys'
import { useBoardFilter, useBoardLayout } from './board-layout'
import { boardListBy, boardTree } from './board-tree'
import type { BoardShown } from './board-rows'
import { BoardCardMenu } from './BoardCardMenu'
import { useCardMotion } from './useCardMotion'
import { ROW_GUESS } from './BoardRowList'

const entryOf = (e: React.SyntheticEvent): HTMLElement | null => (e.target as Element).closest<HTMLElement>('.bd-entry[data-n]')

function useKeptScroll(ref: React.RefObject<HTMLElement | null>, shape: BoardShape, by: string): () => void {
  const { scroll } = useBoardLayout()
  const filter = useBoard((s) => s.boardFilter)
  const last = useRef({ filter, by })
  useLayoutEffect(() => {
    const el = ref.current!
    if (last.current.filter !== filter || last.current.by !== by) scroll.forget()
    last.current = { filter, by }
    const { left, top } = scroll.at(shape)
    el.scrollLeft = left
    el.scrollTop = top
  }, [ref, scroll, shape, filter, by])
  return () => {
    const { scrollLeft: left, scrollTop: top } = ref.current!
    scroll.keep(shape, { left, top })
  }
}

function rowHeight(area: HTMLElement): number {
  const rows = [...area.querySelectorAll<HTMLElement>('.bd-entry')]
  return rows.reduce((sum, row) => sum + row.offsetHeight, 0) / rows.length || ROW_GUESS
}

const VIEW_TRIES = 30
const STILL_FRAMES = 4
const FRAME_MS = 16

interface ListSpot {
  readonly group: number
  readonly row: number
}

function spotOf(board: Board, filter: BoardFilter, open: number | null): ListSpot | null {
  const lists = filter.closed ? [boardClosedMatching(board, filter)] : boardTree(board, filter).groups.map((g) => g.items)
  const group = lists.findIndex((items) => items.some((i) => i.number === open))
  return group < 0 ? null : { group, row: lists[group]!.findIndex((i) => i.number === open) }
}

function useOpenInView(ref: React.RefObject<HTMLElement | null>, board: Board, by: string): void {
  const open = useBoard((s) => s.boardItemOpen)
  const filter = useBoardFilter(board)
  const spot = useRef<ListSpot | null>(null)
  useLayoutEffect(() => {
    spot.current = open === null ? null : spotOf(board, filter, open)
  })
  useLayoutEffect(() => {
    const el = ref.current!
    let timer: ReturnType<typeof setTimeout> | undefined
    const look = (tries: number, still = 0): void => {
      const row = el.querySelector<HTMLElement>('.bd-entry[aria-current]')
      if (!spot.current || !tries || still === STILL_FRAMES) return
      const list = el.querySelectorAll('.bd-group, .bd-tree.closed')[spot.current.group]
      if (row) row.scrollIntoView?.({ block: 'nearest' })
      else if (list) el.scrollTop += (list.getBoundingClientRect().top - el.getBoundingClientRect().top) / docZoom() + spot.current.row * rowHeight(el)
      timer = setTimeout(() => look(tries - 1, row ? still + 1 : 0), FRAME_MS)
    }
    if (open !== null) timer = setTimeout(() => look(VIEW_TRIES), 0)
    return () => clearTimeout(timer)
  }, [ref, open, by])
}

export interface BoardAreaProps {
  board: Board
  shape: BoardShape
  shown?: BoardShown | undefined
  children: ReactNode
}

export function BoardArea({ board, shape, shown, children }: BoardAreaProps) {
  const ref = useRef<HTMLDivElement>(null)
  const host = useBoardHost()
  const layout = useBoardLayout()
  const { setArea } = layout
  const filter = useBoardFilter(board)
  const [menu, setMenu] = useState<{ itemNumber: number; pos: MenuPos } | null>(null)
  const menuItem = menu && boardItemByNumber(board, menu.itemNumber)
  const by = boardListBy(board)
  const keepScroll = useKeptScroll(ref, shape, by)
  useOpenInView(ref, board, by)
  useCardMotion(ref, board.items)
  useLayoutEffect(() => {
    setArea(ref.current)
    return () => setArea(null)
  }, [setArea])
  return (
    <div
      ref={ref}
      className={`bd-area ${shape}`}
      onScroll={keepScroll}
      onClick={(e) => {
        const entry = entryOf(e)
        if (entry) layout.openItem(Number(entry.dataset['n']))
      }}
      onKeyDown={(e) =>
        onBoardKey(e, { surface: host.store.getState(), board, filter, shown, open: layout.openItem, openMenu: (itemNumber, pos) => setMenu({ itemNumber, pos }) })
      }
      onContextMenu={(e) => {
        const entry = entryOf(e)
        if (!entry) return
        e.preventDefault()
        setMenu({ itemNumber: Number(entry.dataset['n']), pos: { x: e.clientX, y: e.clientY } })
      }}
    >
      {children}
      {menuItem && <BoardCardMenu board={board} item={menuItem} pos={menu.pos} onClose={() => setMenu(null)} />}
    </div>
  )
}
