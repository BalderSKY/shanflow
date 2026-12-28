// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Board, BoardItem } from '@shared/protocol'
import { boardItemWaitsForUser } from '@shared/board/board-read'

export type BoardMark = 'todo' | 'progress' | 'blocked' | 'hold' | 'review' | 'sreview' | 'done' | 'cancelled' | 'skip'

export interface BoardMarkDrawing {
  readonly d: string
  readonly ink: string
  readonly width: string
}

export const BOARD_MARK_BOX = '0 0 24 24'
export const BOARD_MARK_STROKE = '1.8'

export const BOARD_EYE =
  'M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
const RING = 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0'

const drawing = (d: string, token: string, width = BOARD_MARK_STROKE): BoardMarkDrawing => ({ d, ink: `var(--${token})`, width })

const DRAWINGS: Record<BoardMark, BoardMarkDrawing> = {
  review: drawing(BOARD_EYE, 'need'),
  sreview: drawing('M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z', 'text-2'),
  blocked: drawing(`${RING}M4.929 4.929 19.07 19.071`, 'danger'),
  hold: drawing('M8 5v14M16 5v14', 'text-2', '3.6'),
  progress: drawing(`${RING}M12 6v6l4 2`, 'text-2'),
  todo: drawing(RING, 'text-2'),
  done: drawing('M20 6 9 17l-5-5', 'text-2'),
  cancelled: drawing('M18 6 6 18M6 6l12 12', 'text-2'),
  skip: drawing('M5 12h14', 'text-2')
}

const RUNNING = drawing(DRAWINGS.progress.d, 'accent')

export const boardMarkDrawing = (mark: BoardMark, live = false): BoardMarkDrawing => (live && mark === 'progress' ? RUNNING : DRAWINGS[mark])

export function boardItemMark(board: Board, item: BoardItem): BoardMark {
  if (item.closed) return item.closed.kind === 'done' ? 'done' : 'cancelled'
  if (item.hold) return 'hold'
  switch (item.status) {
    case 'todo':
      return 'todo'
    case 'in_progress':
      return 'progress'
    case 'blocked':
      return 'blocked'
    case 'in_review':
      return boardItemWaitsForUser(board, item) ? 'review' : 'sreview'
  }
}

const SVG_NS = 'http://www.w3.org/2000/svg'

export function buildBoardMarkSvg(mark: BoardMark, live = false): SVGSVGElement {
  const { d, ink, width } = boardMarkDrawing(mark, live)
  const svg = document.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('class', 'bd-mark')
  svg.setAttribute('viewBox', BOARD_MARK_BOX)
  svg.setAttribute('aria-hidden', 'true')
  const path = document.createElementNS(SVG_NS, 'path')
  path.setAttribute('d', d)
  Object.assign(svg.style, { stroke: ink, strokeWidth: width })
  svg.appendChild(path)
  return svg
}
