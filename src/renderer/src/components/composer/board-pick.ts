// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Board, BoardItem } from '@shared/protocol'
import { boardPickerItems } from '../../store/board-selectors'

const matches = (item: BoardItem, q: string): boolean =>
  /^\d+$/.test(q) ? String(item.number).startsWith(q) : item.title.toLowerCase().includes(q)

export function boardPickRows(board: Board, query: string): BoardItem[] {
  const q = query.trim().toLowerCase()
  const rows = boardPickerItems(board)
  return q ? rows.filter((item) => matches(item, q)) : rows
}
