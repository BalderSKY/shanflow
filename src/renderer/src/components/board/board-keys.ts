// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Board, BoardItem } from '@shared/protocol'
import { boardItemByNumber, boardItemsByStage } from '@shared/board/board-read'
import { isComposing } from '../lib/keyboard'
import type { MenuPos } from '../sidebar/RailMenu'
import { isMenuKey } from '../sidebar/row-keys'
import { assertNever } from '../lib/assertNever'
import { formAt, moveBoardCard } from './board-act'
import type { BoardFilter } from './board-filter'
import type { BoardSurface } from './board-host'
import { boardCardKey, boardColumnTarget, boardPriorityCommand, boardStageStep, type BoardCardKey, type BoardFocusDir } from './board-moves'
import type { BoardRow, BoardShown } from './board-rows'
import { boardTree } from './board-tree'

export interface BoardKeyScope {
  readonly surface: BoardSurface
  readonly board: Board
  readonly filter: BoardFilter
  readonly shown: BoardShown | undefined
  readonly open: (itemNumber: number) => void
  readonly openMenu: (itemNumber: number, pos: MenuPos) => void
}

const numbersOf = (items: readonly BoardItem[]): number[] => items.map((i) => i.number)

const rowOf = ({ rows }: BoardShown, item: BoardItem): BoardRow | undefined => rows.find((r) => r.groups.some((g) => g.items.includes(item)))

function columnTarget(shown: BoardShown, item: BoardItem, dir: BoardFocusDir): number | null {
  const across = dir === 'left' || dir === 'right'
  const rows = shown.rows.filter((r) => !r.folded)
  const stages = across ? rowOf(shown, item)!.groups.map((g) => g.items) : shown.stages.map((_, at) => rows.flatMap((r) => r.groups[at]!.items))
  return boardColumnTarget(stages.map(numbersOf), item.number, dir)
}

function moveInList(area: HTMLElement, from: HTMLElement, dir: BoardFocusDir): void {
  if (dir === 'left') return from.closest('.bd-group')?.querySelector<HTMLElement>('button.bd-ghead')?.focus()
  const stops = [...area.querySelectorAll<HTMLElement>('.bd-entry[data-n], button.bd-ghead')]
  stops[stops.indexOf(from) + (dir === 'up' ? -1 : 1)]?.focus()
}

function moveFocus(e: React.KeyboardEvent<HTMLElement>, { shown }: BoardKeyScope, item: BoardItem, dir: BoardFocusDir): void {
  if (shown && !item.closed) {
    const to = columnTarget(shown, item, dir)
    if (to !== null) e.currentTarget.querySelector<HTMLElement>(`.bd-entry[data-n="${to}"]`)?.focus()
    return
  }
  moveInList(e.currentTarget, (e.target as HTMLElement).closest<HTMLElement>('.bd-entry')!, dir)
}

function peersOf({ board, shown, filter }: BoardKeyScope, item: BoardItem): BoardItem[] {
  if (shown) return rowOf(shown, item)!.groups.find((g) => g.stage.id === item.stageId)!.items
  const group = boardTree(board, filter).groups.find((g) => g.items.includes(item))!
  return group.items.filter((i) => i.stageId === item.stageId)
}

const onlyInColumns = (key: BoardCardKey): boolean => key.kind === 'stage' || (key.kind === 'focus' && key.dir === 'right')

function keyFor(e: React.KeyboardEvent, item: BoardItem, inColumns: boolean): BoardCardKey | null {
  const key = boardCardKey(e.key, e.altKey)
  if (!key || (onlyInColumns(key) && !inColumns)) return null
  return item.closed && (key.kind === 'priority' || key.kind === 'stage') ? null : key
}

function onHeadKey(e: React.KeyboardEvent<HTMLElement>, head: HTMLElement): void {
  if ((e.key !== 'ArrowUp' && e.key !== 'ArrowDown') || e.altKey) return
  e.preventDefault()
  moveInList(e.currentTarget, head, e.key === 'ArrowUp' ? 'up' : 'down')
}

function onEntryKey(e: React.KeyboardEvent<HTMLElement>, scope: BoardKeyScope, entry: HTMLElement): void {
  const { surface: s, board, shown } = scope
  const itemNumber = Number(entry.dataset['n'])
  const item = boardItemByNumber(board, itemNumber)!
  if (isMenuKey(e)) {
    e.preventDefault()
    const r = entry.getBoundingClientRect()
    return scope.openMenu(itemNumber, { x: r.left + 16, y: r.bottom - 4, fromKeyboard: true })
  }
  const key = keyFor(e, item, !!shown && !item.closed)
  if (!key) return
  e.preventDefault()
  switch (key.kind) {
    case 'open':
      return scope.open(itemNumber)
    case 'focus':
      return moveFocus(e, scope, item, key.dir)
    case 'priority': {
      const command = boardPriorityCommand(peersOf(scope, item), itemNumber, key.dir, boardItemsByStage(board)[item.stageId])
      if (command) void s.actOnBoard(command)
      return
    }
    case 'stage': {
      const to = boardStageStep(board, item, key.dir)
      if (to) moveBoardCard(s, board, item, { stageId: to.id, at: formAt(entry, true) })
      return
    }
    default:
      return assertNever(key)
  }
}

export function onBoardKey(e: React.KeyboardEvent<HTMLElement>, scope: BoardKeyScope): void {
  if (e.defaultPrevented || isComposing(e.nativeEvent) || e.metaKey || e.ctrlKey) return
  const stop = (e.target as HTMLElement).closest<HTMLElement>('.bd-entry[data-n], button.bd-ghead')
  if (stop?.matches('.bd-ghead')) onHeadKey(e, stop)
  else if (stop) onEntryKey(e, scope, stop)
}
