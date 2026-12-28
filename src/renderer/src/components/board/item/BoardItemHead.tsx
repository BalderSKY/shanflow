// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useRef, useState } from 'react'
import type { Board, BoardItem } from '@shared/protocol'
import { boardItemByNumber } from '@shared/board/board-read'
import { useT } from '../../../i18n'
import type { MenuPos } from '../../sidebar/RailMenu'
import { formAt } from '../board-act'
import { useBoardLayout } from '../board-layout'
import { BoardCardMenu } from '../BoardCardMenu'
import { BoardHeadGlyph } from '../BoardGlyphs'

export const BoardItemName = ({ itemNumber }: { itemNumber: number }) => <span className="nm bdi-name">#{itemNumber}</span>

function BoardItemMore({ board, item }: { board: Board; item: BoardItem }) {
  const t = useT()
  const ref = useRef<HTMLButtonElement>(null)
  const [pos, setPos] = useState<MenuPos | null>(null)
  return (
    <>
      <button
        ref={ref}
        className="ico-btn bd-ib"
        aria-label={t('board-item.more')}
        data-tip={t('board-item.more')}
        aria-haspopup="menu"
        aria-expanded={pos !== null}
        onClick={(e) => setPos(pos ? null : formAt(e.currentTarget, e.detail === 0))}
      >
        <BoardHeadGlyph kind="more" />
      </button>
      {pos && <BoardCardMenu board={board} item={item} pos={pos} onClose={() => setPos(null)} />}
    </>
  )
}

export function BoardItemSteps({ board, itemNumber }: { board: Board; itemNumber: number }) {
  const t = useT()
  const { order, stepTo } = useBoardLayout()
  const item = boardItemByNumber(board, itemNumber)
  if (!item) return null
  const numbers = order.filter((n) => boardItemByNumber(board, n))
  const at = numbers.indexOf(itemNumber)
  const place = at >= 0 && t('board-item.place', { at: at + 1, count: numbers.length })
  const step = (dir: 1 | -1) => {
    const to = at < 0 ? undefined : numbers[at + dir]
    const name = [t(dir < 0 ? 'board-item.previous' : 'board-item.next'), place].filter(Boolean).join(' · ')
    return (
      <button
        className={`ico-btn bd-ib ${dir < 0 ? 'bd-step-previous' : 'bd-step-next'}`}
        aria-label={name}
        data-tip={name}
        disabled={to === undefined}
        onClick={() => to !== undefined && stepTo(to)}
      >
        <BoardHeadGlyph kind={dir < 0 ? 'back' : 'next'} />
      </button>
    )
  }
  return (
    <>
      {place && <span className="bdi-place">{place}</span>}
      {step(-1)}
      {step(1)}
      <BoardItemMore board={board} item={item} />
    </>
  )
}

export function BoardItemPaneHead({ board, item }: { board: Board; item: BoardItem }) {
  const t = useT()
  const { closeItem } = useBoardLayout()
  const close = t('board-item.close')
  return (
    <div className="bdi-head">
      <BoardItemName itemNumber={item.number} />
      <BoardItemSteps board={board} itemNumber={item.number} />
      <button className="ico-btn bd-ib bdi-close" aria-label={close} data-tip={`${close} · Esc`} onClick={closeItem}>
        <BoardHeadGlyph kind="x" />
      </button>
    </div>
  )
}
