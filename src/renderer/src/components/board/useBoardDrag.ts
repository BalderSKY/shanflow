// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useState } from 'react'
import type { Board, BoardItem } from '@shared/protocol'
import { boardItemByNumber, boardTopicById } from '@shared/board/board-read'
import { dropBoardCard } from './board-act'
import { useBoardHost } from './board-host'
import type { BoardGroup } from './board-tree'
import { boardDropLights, boardRowDrop, samePlace, type BoardPlace, type BoardRowDrop } from './board-moves'

const BOARD_MIME = 'application/x-shanflow-board-item'
const NO_PICTURE = document.createElement('img')
NO_PICTURE.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

export interface BoardDropLine {
  readonly number: number
  readonly side: 'before' | 'after'
}

export interface BoardDragOver extends BoardPlace {
  readonly index: number | null
  readonly line: BoardDropLine | null
}

export interface BoardZone {
  onDragOver: (e: React.DragEvent<HTMLElement>) => void
  onDragLeave: (e: React.DragEvent<HTMLElement>) => void
  onDrop: (e: React.DragEvent<HTMLElement>) => void
}

export interface BoardDrag {
  readonly item: BoardItem | undefined
  readonly over: BoardDragOver | null
  readonly drop: BoardRowDrop | null
  start: (e: React.DragEvent, item: BoardItem) => void
  cards: (place: BoardPlace, items: readonly BoardItem[], first: number) => BoardZone
  group: (group: BoardGroup) => BoardZone
}

type Aim = (e: React.DragEvent<HTMLElement>, item: BoardItem) => (BoardDragOver & { items: readonly BoardItem[] }) | null

const lowerHalf = (el: Element, y: number): boolean => {
  const r = el.getBoundingClientRect()
  return y > r.top + r.height / 2
}

const others = (items: readonly BoardItem[], item: BoardItem): BoardItem[] => items.filter((i) => i.number !== item.number)

const aimAtCards =
  (place: BoardPlace, items: readonly BoardItem[], first: number): Aim =>
  (e, item) => {
    const cards = [...e.currentTarget.querySelectorAll(':scope > .bd-entry:not(.dragging)')]
    const index = first + cards.filter((card) => lowerHalf(card, e.clientY)).length
    const rest = others(items, item)
    const [next, last] = [rest[index], rest.at(-1)]
    const line: BoardDropLine | null = next ? { number: next.number, side: 'before' } : last ? { number: last.number, side: 'after' } : null
    return { ...place, items, index, line }
  }

const aimAtRows =
  (items: readonly BoardItem[]): Aim =>
  (e, item) => {
    const row = (e.target as Element).closest<HTMLElement>('.bd-entry')
    const number = Number(row?.dataset['n'])
    const peers = items.filter((i) => i.stageId === item.stageId)
    const at = others(peers, item).findIndex((i) => i.number === number)
    if (!row || at < 0) return null
    const below = lowerHalf(row, e.clientY)
    return { stageId: item.stageId, items: peers, index: at + (below ? 1 : 0), line: { number, side: below ? 'after' : 'before' } }
  }

const aimAtGroup =
  ({ gives, items }: BoardGroup): Aim =>
  (e, item) => {
    const place = { topicId: item.topicId ?? null, stageId: item.stageId, ...gives }
    const its = place.stageId === item.stageId && place.topicId === (item.topicId ?? null)
    return its ? aimAtRows(items)(e, item) : { stageId: item.stageId, ...gives, items: [], index: null, line: null }
  }

const sameOver = (a: BoardDragOver | null, b: BoardDragOver): boolean =>
  samePlace(a, b) && a?.index === b.index && a.line?.number === b.line?.number && a.line?.side === b.line?.side

export function useBoardDrag(board: Board): BoardDrag {
  const host = useBoardHost()
  const [dragging, setDragging] = useState<number | null>(null)
  const [pointed, setOver] = useState<BoardDragOver | null>(null)
  const picked = dragging === null ? undefined : boardItemByNumber(board, dragging)
  const item = picked?.closed ? undefined : picked
  const over = item && pointed && (!pointed.topicId || boardTopicById(board, pointed.topicId)) ? pointed : null
  const end = (): void => {
    setDragging(null)
    setOver(null)
  }
  const zone = (aim: Aim): BoardZone => ({
    onDragOver: (e) => {
      if (!item) return
      const next = aim(e, item)
      if (!next) return setOver(null)
      e.preventDefault()
      const { items: _items, ...place } = next
      if (!sameOver(over, place)) setOver(place)
    },
    onDragLeave: (e) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(null)
    },
    onDrop: (e) => {
      const to = item && aim(e, item)
      if (!item || !to) return
      e.preventDefault()
      dropBoardCard(host.store.getState(), board, item, { ...to, at: { x: e.clientX, y: e.clientY } })
      end()
    }
  })
  return {
    item,
    over,
    drop: item && over ? boardRowDrop(board, item, over) : null,
    start: (e, it) => {
      e.dataTransfer.setData(BOARD_MIME, `#${it.number}`)
      e.dataTransfer.effectAllowed = 'move'
      e.dataTransfer.setDragImage(NO_PICTURE, 0, 0)
      e.currentTarget.addEventListener('dragend', end, { once: true })
      setDragging(it.number)
    },
    cards: (place, items, first) => zone(aimAtCards(place, items, first)),
    group: (group) => zone(aimAtGroup(group))
  }
}

export function dropLight({ over, drop }: BoardDrag, place: Partial<BoardPlace>): string {
  if (!over || !drop || !boardDropLights(drop)) return ''
  if (place.stageId !== undefined && over.stageId !== place.stageId) return ''
  if (place.topicId !== undefined && over.topicId !== place.topicId) return ''
  return drop.stage.kind === 'approves' ? 'to yes' : 'to'
}

export const dropLine = ({ over, drop }: BoardDrag, item: BoardItem): 'before' | 'after' | undefined =>
  over?.line?.number === item.number && drop?.stage.kind === 'reorder' && !drop.topic ? over.line.side : undefined
