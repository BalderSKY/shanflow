// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useEffect, useState, type ReactNode } from 'react'
import { useStore as useZustandStore } from 'zustand'
import type { Board, BoardListView, ProjectId } from '@shared/protocol'
import { useStopState, useWide, type ListStop } from '../lib/placement/ListLayout'
import type { ListWidth } from '../lib/placement/listRange'
import { useListToggle } from '../lib/placement/ListToggle'
import { boardFilterNow, type BoardFilter } from './board-filter'
import type { BoardHost } from './board-host'
import { boardKeptScroll, type BoardLayout } from './board-layout'
import { focusEntry, focusItemTitle } from './board-open'
import { boardListBy, boardListOrder, boardStartsOpen, boardTree } from './board-tree'
import { BoardPeek } from './BoardList'

const COLUMNS_FROM = 720

interface ItemOrder {
  readonly filter: BoardFilter
  readonly by: BoardListView['by'] | null
  readonly opened: number
  readonly numbers: readonly number[]
}

function useItemOrder(board: Board | null, filter: BoardFilter, itemNumber: number | null): [readonly number[], () => void] {
  const [kept, setKept] = useState<ItemOrder | null>(null)
  const by = board && boardListBy(board)
  const holds = kept?.filter === filter && kept.by === by && itemNumber !== null && (kept.opened === itemNumber || kept.numbers.includes(itemNumber))
  if (board && itemNumber !== null && !holds)
    setKept({ filter, by, opened: itemNumber, numbers: boardListOrder(board, boardFilterNow(board, filter)).map((i) => i.number) })
  if (itemNumber === null && kept) setKept(null)
  return [kept?.numbers ?? [], () => setKept(null)]
}

function useOpenedHead(host: BoardHost, board: Board | null, itemNumber: number | null, startsOpen: boolean): void {
  const by = board && boardListBy(board)
  useEffect(() => {
    if (!board || itemNumber === null) return
    const { boardFilter, actOnBoard } = host.store.getState()
    const { groups } = boardTree(board, boardFilterNow(board, boardFilter), startsOpen)
    const shut = groups.find((g) => !g.open && g.items.some((i) => i.number === itemNumber))
    if (shut) void actOnBoard({ op: 'show_list', heads: { [shut.key]: true } })
  }, [itemNumber, by])
}

function useStartsOpen(projectId: ProjectId | null, board: Board | null): boolean {
  const [kept, setKept] = useState<{ projectId: ProjectId | null; open: boolean } | null>(null)
  if (board && kept?.projectId !== projectId) setKept({ projectId, open: boardStartsOpen(board) })
  return kept?.open ?? true
}

export interface BoardFrame {
  readonly layout: BoardLayout
  readonly stop: ListStop
  readonly setRoot: (el: HTMLElement | null) => void
  readonly lead: ReactNode
  readonly slide: ReactNode
}

export function useBoardFrame(host: BoardHost, board: Board | null, list: ListWidth, guess: boolean): BoardFrame {
  const s = host.store.getState
  const open = useZustandStore(host.store, (st) => st.boardItemOpen)
  const filter = useZustandStore(host.store, (st) => st.boardFilter)
  const itemNumber = board?.on ? open : null
  const [root, setRoot] = useState<HTMLElement | null>(null)
  const [area, setArea] = useState<HTMLElement | null>(null)
  const [searching, setSearching] = useState(false)
  const [scroll] = useState(boardKeptScroll)
  const [order, forgetOrder] = useItemOrder(board, filter, itemNumber)
  const startsOpen = useStartsOpen(host.projectId, board)
  useOpenedHead(host, board, itemNumber, startsOpen)
  const wide = useWide(root, guess, COLUMNS_FROM)
  const roomy = useWide(root, guess)
  const stop = useStopState({ wide: roomy, off: false, flipOff: () => {}, list, open: itemNumber !== null, itemKey: itemNumber })
  const stepTo = (n: number): void => {
    s().openBoardItem(n)
    focusItemTitle()
  }
  const layout: BoardLayout = {
    columns: wide && itemNumber === null,
    wide,
    roomy,
    area,
    setArea,
    scroll,
    searching,
    setSearching,
    order,
    startsOpen,
    openItem: (n) => {
      forgetOrder()
      stepTo(n)
    },
    stepTo,
    closeItem: () => {
      s().openBoardItem(null)
      if (itemNumber !== null) focusEntry(itemNumber, order)
    }
  }
  const { toggle, slide } = useListToggle({
    itemKey: itemNumber,
    beside: stop.beside,
    onColumn: stop.beside ? undefined : layout.closeItem,
    list: { items: '.bd-row', current: '.bd-row[aria-current]', width: list, body: () => board && <BoardPeek board={board} /> }
  })
  const lead = itemNumber !== null && (stop.beside ? <span hidden>{toggle}</span> : toggle)
  return { layout, stop, setRoot, lead: lead || undefined, slide: itemNumber !== null && !stop.beside && slide }
}
