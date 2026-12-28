// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Board } from '@shared/protocol'
import { boardStageName } from '@shared/board/board-read'
import { useT } from '../../i18n'
import { NO_BOARD_FILTER, boardFilterHasText, boardHolderKey, boardHolders, boardPickedStage, type BoardFilter } from './board-filter'
import { useBoard } from './board-host'
import { useBoardFilter, useBoardLayout, useNarrowBoard } from './board-layout'
import { BoardHeadGlyph } from './BoardGlyphs'
import { BoardSearchField } from './BoardSearch'

type Chip = [key: 'stageId' | 'typeId' | 'holder', label: string]

function useChips(board: Board, f: BoardFilter): Chip[] {
  const t = useT()
  const named = useBoard((s) => s.sessions.find((x) => x.id === f.holder)?.title)
  const holder = boardHolders(board).find((h) => boardHolderKey(h) === f.holder)
  const { columns } = useBoardLayout()
  const stageId = columns ? null : boardPickedStage(f)
  const chips: (Chip | false)[] = [
    !!stageId && ['stageId', boardStageName(board, stageId)],
    !!f.typeId && ['typeId', board.types.find((x) => x.id === f.typeId)?.name ?? f.typeId],
    !!f.holder && ['holder', holder?.kind === 'session' ? holder.name : (named ?? t('board.you'))]
  ]
  return chips.filter((c): c is Chip => c !== false)
}

export function BoardFinder({ board }: { board: Board }) {
  const t = useT()
  const filter = useBoardFilter(board)
  const chips = useChips(board, filter)
  const narrow = useNarrowBoard(board)
  const { searching } = useBoardLayout()
  const field = searching || boardFilterHasText(filter)
  if (!field && !chips.length) return null
  return (
    <div className="bd-finder">
      {field && <BoardSearchField board={board} />}
      {chips.map(([key, label]) => (
        <button key={key} className="bd-act bd-chip" aria-label={t('board.filter.remove', { name: label })} data-tip={t('board.filter.remove', { name: label })} onClick={() => narrow({ [key]: NO_BOARD_FILTER[key] })}>
          {label}
          <BoardHeadGlyph kind="x" />
        </button>
      ))}
    </div>
  )
}

export function BoardNotice() {
  const t = useT()
  const notice = useBoard((s) => s.boardNotice)
  const clear = useBoard((s) => s.clearBoardNotice)
  if (!notice) return null
  return (
    <div className="bd-notice" role="status">
      <span>{notice}</span>
      <button aria-label={t('board.notice.dismiss')} data-tip={t('board.notice.dismiss')} onClick={clear}>
        <BoardHeadGlyph kind="x" />
      </button>
    </div>
  )
}
