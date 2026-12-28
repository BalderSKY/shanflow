// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { createContext, useContext } from 'react'
import type { Board } from '@shared/protocol'
import { boardFilterNow, type BoardFilter } from './board-filter'
import { useBoard, useBoardHost } from './board-host'
import { boardItemBeside, boardTree, type BoardTree } from './board-tree'

export interface BoardScroll {
  readonly left: number
  readonly top: number
}

type Shape = 'columns' | 'list'

export interface BoardKeptScroll {
  at(shape: Shape): BoardScroll
  keep(shape: Shape, at: BoardScroll): void
  forget(): void
}

export function boardKeptScroll(): BoardKeptScroll {
  const kept = new Map<Shape, BoardScroll>()
  return {
    at: (shape) => kept.get(shape) ?? { left: 0, top: 0 },
    keep: (shape, at) => void kept.set(shape, at),
    forget: () => kept.clear()
  }
}

export interface BoardLayout {
  readonly columns: boolean
  readonly wide: boolean
  readonly roomy: boolean
  readonly area: HTMLElement | null
  setArea(el: HTMLElement | null): void
  readonly scroll: BoardKeptScroll
  readonly searching: boolean
  setSearching(on: boolean): void
  readonly order: readonly number[]
  readonly startsOpen: boolean
  openItem(itemNumber: number): void
  stepTo(itemNumber: number): void
  closeItem(): void
}

const BoardLayoutContext = createContext<BoardLayout | null>(null)

export const BoardLayoutProvider = BoardLayoutContext.Provider

export const useBoardLayout = (): BoardLayout => useContext(BoardLayoutContext)!

export const useBoardFilter = (board: Board): BoardFilter => boardFilterNow(board, useBoard((s) => s.boardFilter))

export const useBoardTree = (board: Board): BoardTree => boardTree(board, useBoardFilter(board), useBoardLayout().startsOpen)

export function useNarrowBoard(board: Board): (patch: Partial<BoardFilter>) => void {
  const { roomy } = useBoardLayout()
  const s = useBoardHost().store.getState
  return (patch) => {
    s().setBoardFilter(patch)
    const { boardItemOpen: open, boardFilter } = s()
    if (open === null) return
    const next = roomy ? boardItemBeside(board, boardFilter, open) : null
    if (next !== open) s().openBoardItem(next)
  }
}
