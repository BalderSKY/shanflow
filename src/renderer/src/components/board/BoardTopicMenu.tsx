// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Board, BoardItem } from '@shared/protocol'
import { boardTopicOf } from '@shared/board/board-read'
import { useT } from '../../i18n'
import { RailMenu, type MenuPos } from '../sidebar/RailMenu'
import { refocusCardAfter } from './board-act'
import { NO_BOARD_FILTER } from './board-filter'
import { useBoard } from './board-host'
import { useNarrowBoard } from './board-layout'
import { BoardMenuStep } from './BoardMenuStep'
import { BoardTopicPicker } from './BoardTopicPicker'

export interface BoardTopicMenuProps {
  board: Board
  item: BoardItem
  pos: MenuPos
  visit?: boolean
  inside?: React.RefObject<HTMLElement | null>
  onClose: () => void
}

export function BoardTopicMenu({ board, item, pos, visit = false, inside, onClose }: BoardTopicMenuProps) {
  const t = useT()
  const actOnBoard = useBoard((s) => s.actOnBoard)
  const narrow = useNarrowBoard(board)
  const current = boardTopicOf(board, item)
  const put = (topicId: string | null): void => {
    onClose()
    if (topicId === current?.id) return
    const done = actOnBoard({ op: 'set_topic', itemNumbers: [item.number], topicId })
    if (pos.fromKeyboard) refocusCardAfter(done, item.number)
  }
  return (
    <RailMenu pos={pos} onClose={onClose} {...(inside && { alsoInside: [inside] })} className="ctx-menu bd-menu bd-filter">
      <BoardMenuStep label={t('board.cardMenu.topic')}>
        {visit && current && (
          <>
            <button
              role="menuitem"
              onClick={() => {
                onClose()
                narrow({ ...NO_BOARD_FILTER, topicId: current.id })
              }}
            >
              <span className="bd-topic-mark" />
              <span className="bd-mname">{t('board.topic.open', { name: current.name })}</span>
            </button>
            <div className="rail-div" role="separator" />
          </>
        )}
        <BoardTopicPicker board={board} picked={current?.id} onPick={put} />
        {current && (
          <>
            <div className="rail-div" role="separator" />
            <button role="menuitem" onClick={() => put(null)}>
              <span className="bd-topic-mark" />
              {t('board.topic.none')}
            </button>
          </>
        )}
      </BoardMenuStep>
    </RailMenu>
  )
}
