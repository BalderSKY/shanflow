// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useLayoutEffect, useRef } from 'react'
import type { Board } from '@shared/protocol'
import { docZoom } from '../../fontScale'
import { useT } from '../../i18n'
import { cx } from '../controls/Button'
import { useBoardFilter } from './board-layout'
import type { BoardGroup, BoardTree as Tree } from './board-tree'
import { BoardGroupHead } from './BoardGroupHead'
import { BoardRowList, ROW_GUESS } from './BoardRowList'
import { dropLight, type BoardDrag } from './useBoardDrag'
import { BOARD_WINDOW_FROM } from './useCardWindow'
import { useNearRow } from './useNearRow'

interface GroupProps {
  board: Board
  tree: Tree
  group: BoardGroup
  drag: BoardDrag
  above: number
  windowed: boolean
}

function GroupRows({ board, tree, group: { items }, drag, above, windowed }: GroupProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { topicId } = useBoardFilter(board)
  const { near, height } = useNearRow(ref, { near: above < BOARD_WINDOW_FROM, height: items.length * ROW_GUESS }, windowed)
  const shown = near || items.some((i) => i.number === drag.item?.number)
  const byStage = tree.by === 'stages'
  return (
    <div ref={ref} style={shown ? undefined : { height }}>
      {shown && <BoardRowList board={board} items={items} names={{ stage: !byStage, topic: byStage && !topicId }} drag={drag} />}
    </div>
  )
}

function useFoldInPlace(ref: React.RefObject<HTMLElement | null>, open: boolean): void {
  const was = useRef(open)
  useLayoutEffect(() => {
    const folded = was.current && !open
    was.current = open
    if (!folded) return
    const section = ref.current!
    const area = section.closest<HTMLElement>('.bd-area')!
    const above = (area.getBoundingClientRect().top - section.getBoundingClientRect().top) / docZoom()
    if (above > 0) area.scrollTop -= above
  }, [ref, open])
}

function Group(props: GroupProps) {
  const { board, tree, group, drag } = props
  const t = useT()
  const ref = useRef<HTMLElement>(null)
  useFoldInPlace(ref, group.open)
  const name = group.topic?.name ?? group.stage?.name ?? t('board.topic.none')
  return (
    <section ref={ref} className={cx('bd-group', dropLight(drag, group.gives))} aria-label={name} {...drag.group(group)}>
      {tree.headed && <BoardGroupHead board={board} group={group} foldable={tree.foldable} />}
      {group.open && group.items.length > 0 && <GroupRows {...props} />}
    </section>
  )
}

export function BoardTree({ board, tree, drag }: { board: Board; tree: Tree; drag: BoardDrag }) {
  const open = tree.groups.map((g) => (g.open ? g.items.length : 0))
  const above = open.map((_, at) => open.slice(0, at).reduce((sum, n) => sum + n, 0))
  const windowed = open.reduce((sum, n) => sum + n, 0) > BOARD_WINDOW_FROM
  return (
    <div className={cx('bd-tree', !tree.headed && 'flat')}>
      {tree.groups.map((group, at) => (
        <Group key={group.key} board={board} tree={tree} group={group} drag={drag} above={above[at]!} windowed={windowed} />
      ))}
    </div>
  )
}
