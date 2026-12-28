// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Board, BoardItem } from '@shared/protocol'
import { useT } from '../../../i18n'
import { boardGroupsApart, boardThingKey, boardThingRows } from './board-item-outputs'
import { useFirst } from './BoardItemFold'
import { BoardItemGroup } from './BoardItemGroup'
import { BoardItemOutputRow } from './BoardItemOutput'

const [SHOWN, WHOLE] = [5, 7]

export function BoardItemOutputs({ board, item }: { board: Board; item: BoardItem }) {
  const t = useT()
  const { rows, groups } = boardGroupsApart(boardThingRows(board, item))
  const list = rows.map((row) => <BoardItemOutputRow key={boardThingKey(row)} itemNumber={item.number} row={row} stages={row.stages} />)
  for (const group of groups) {
    const from = board.stages.map((stage) => stage.name).filter((name) => group.rows.some((row) => row.stages.includes(name)))
    list.push(<BoardItemGroup key={group.kind} itemNumber={item.number} group={group} stages={from} />)
  }
  const [shown, showAll] = useFirst(list, SHOWN, WHOLE)
  if (!list.length) return null
  return (
    <section>
      <h3 className="bdi-sh">{t('board-item.outputs.title')}</h3>
      <ul className="bdi-ol">{shown}</ul>
      {showAll}
    </section>
  )
}
