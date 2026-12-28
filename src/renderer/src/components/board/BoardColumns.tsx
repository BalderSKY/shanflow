// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useRef, type CSSProperties } from 'react'
import type { Board, BoardTopic } from '@shared/protocol'
import { useT } from '../../i18n'
import { cx } from '../controls/Button'
import type { BoardStageGroup } from './board-cards'
import { NO_TOPIC } from './board-filter'
import { useBoard, useBoardTopicDone } from './board-host'
import { useBoardFilter, useNarrowBoard } from './board-layout'
import type { BoardRow, BoardShown } from './board-rows'
import { BoardCell } from './BoardCell'
import { BoardGate } from './BoardGate'
import { BoardHeadGlyph } from './BoardGlyphs'
import { BoardTopicMark } from './marks/BoardTopicMark'
import { dropLight, type BoardDrag } from './useBoardDrag'
import { BOARD_WINDOW_FROM, CARD_GUESS } from './useCardWindow'
import { useNearRow } from './useNearRow'

const COLUMN = 182
const SIDES = 12
const EMPTY = { min: 100, max: 156, letter: 7.5, count: 48, shield: 20 }

function widthOf({ stage, items }: BoardStageGroup): number {
  if (items.length) return COLUMN
  const head = stage.name.length * EMPTY.letter + EMPTY.count + (stage.review ? EMPTY.shield : 0)
  return Math.round(Math.min(EMPTY.max, Math.max(EMPTY.min, head)))
}

function tracksOf(groups: readonly BoardStageGroup[]): CSSProperties {
  if (groups.length === 1) return { '--bd-cols': 'minmax(0, 1fr)', '--bd-min': '0px' } as CSSProperties
  const tracks = groups.map((g) => (g.items.length ? `minmax(${COLUMN}px, 1fr)` : `${widthOf(g)}px`))
  const min = groups.reduce((sum, g) => sum + widthOf(g), SIDES)
  return { '--bd-cols': tracks.join(' '), '--bd-min': `${min}px` } as CSSProperties
}

function StageHeads({ board, stages, drag }: { board: Board; stages: readonly BoardStageGroup[]; drag: BoardDrag }) {
  const t = useT()
  const { stageId } = useBoardFilter(board)
  const narrow = useNarrowBoard(board)
  return (
    <div className="bd-heads">
      {stages.map(({ stage, items }) => {
        const alone = stage.id === stageId
        const does = t(alone ? 'board.stage.all' : 'board.stage.only', { stage: stage.name })
        return (
          <div key={stage.id} data-stage={stage.id} className={cx('bd-head', dropLight(drag, { stageId: stage.id }))}>
            <button
              className="bd-act"
              aria-pressed={alone}
              data-tip={stage.description ?? does}
              data-tip-more={stage.description && does}
              onClick={() => narrow({ stageId: alone ? null : stage.id })}
            >
              {stage.name}
            </button>
            {stage.review && <BoardGate stage={stage} />}
            <span className="n">{items.length}</span>
          </div>
        )
      })}
    </div>
  )
}

const Done = ({ topic }: { topic: BoardTopic }) => <span className="bd-done">{useBoardTopicDone(topic.id)}</span>

function Band({ board, row, foldable, drag }: { board: Board; row: BoardRow; foldable: boolean; drag: BoardDrag }) {
  const t = useT()
  const actOnBoard = useBoard((s) => s.actOnBoard)
  const narrow = useNarrowBoard(board)
  const { topic, folded } = row
  const topicId = topic?.id ?? null
  const name = topic?.name ?? t('board.topic.none')
  const fold = t(folded ? 'board.row.show' : 'board.row.hide')
  return (
    <div className={cx('bd-band', dropLight(drag, { topicId }))}>
      <div>
        {foldable && (
          <button className="ico-btn bd-ib" aria-expanded={!folded} aria-label={fold} data-tip={fold} onClick={() => void actOnBoard({ op: 'fold_row', topicId, folded: !folded })}>
            <BoardHeadGlyph kind={folded ? 'next' : 'chevron'} />
          </button>
        )}
        <button className="bd-act bd-tn" data-tip={name} onClick={() => narrow({ topicId: topicId ?? NO_TOPIC })}>
          {topic && <BoardTopicMark topic={topic} />}
          <span>{name}</span>
        </button>
        {topic ? <Done topic={topic} /> : <span className="bd-done">{t('board.row.open', { count: row.size })}</span>}
      </div>
    </div>
  )
}

interface CellsProps {
  board: Board
  row: BoardRow
  banded: boolean
  drag: BoardDrag
  above: number
  windowed: boolean
}

function Cells({ board, row, banded, drag, above, windowed }: CellsProps) {
  const ref = useRef<HTMLDivElement>(null)
  const tallest = Math.max(...row.groups.map((g) => g.items.length))
  const { near, height } = useNearRow(ref, { near: above < BOARD_WINDOW_FROM, height: tallest * CARD_GUESS }, windowed)
  const shown = near || row.groups.some((g) => g.items.some((i) => i.number === drag.item?.number))
  const topicId = banded ? (row.topic?.id ?? null) : undefined
  return (
    <div ref={ref} className="bd-cells" style={shown ? undefined : { height }}>
      {shown && row.groups.map((group) => <BoardCell key={group.stage.id} board={board} group={group} drag={drag} topicId={topicId} />)}
    </div>
  )
}

export function BoardColumns({ board, shown, drag }: { board: Board; shown: BoardShown; drag: BoardDrag }) {
  const t = useT()
  const { rows, stages, banded, filtered } = shown
  const windowed = shown.items.length > BOARD_WINDOW_FROM
  const above = rows.map((_, at) => rows.slice(0, at).reduce((sum, row) => sum + row.size, 0))
  return (
    <div className={cx('bd-columns', stages.length === 1 && 'alone')} style={tracksOf(stages)}>
      <StageHeads board={board} stages={stages} drag={drag} />
      {rows.map((row, at) => (
        <section key={row.topic?.id ?? 'none'} className="bd-lane" aria-label={banded ? (row.topic?.name ?? t('board.topic.none')) : undefined}>
          {banded && <Band board={board} row={row} foldable={!filtered} drag={drag} />}
          {!row.folded && <Cells board={board} row={row} banded={banded} drag={drag} above={above[at]!} windowed={windowed} />}
        </section>
      ))}
    </div>
  )
}
