// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useState, type KeyboardEvent, type MouseEvent } from 'react'
import type { Board, BoardTopic } from '@shared/protocol'
import { boardItemWaitsForUser, boardTopicCount } from '@shared/board/board-read'
import { useT } from '../../i18n'
import { cx } from '../controls/Button'
import { RailMenu, type MenuPos } from '../sidebar/RailMenu'
import { isMenuKey } from '../sidebar/row-keys'
import { formAt } from './board-act'
import { boardDoneWords, useBoard, useBoardHost } from './board-host'
import { useBoardFilter, useNarrowBoard } from './board-layout'
import type { BoardGroup } from './board-tree'
import { BoardGate } from './BoardGate'
import { BoardGlyph, BoardHeadGlyph } from './BoardGlyphs'
import { statusInk } from './BoardStatusDropdown'
import { BoardTopicMark } from './marks/BoardTopicMark'

function GroupMenu({ board, topic, pos, onClose }: { board: Board; topic: BoardTopic; pos: MenuPos; onClose: () => void }) {
  const t = useT()
  const narrow = useNarrowBoard(board)
  const setBoardForm = useBoard((s) => s.setBoardForm)
  const run = (then: () => void) => () => {
    onClose()
    then()
  }
  return (
    <RailMenu pos={pos} onClose={onClose} className="ctx-menu bd-menu">
      <button onClick={run(() => narrow({ topicId: topic.id }))}>{t('board.topic.open', { name: topic.name })}</button>
      <button onClick={run(() => setBoardForm({ kind: 'edit_topic', topicId: topic.id, at: pos }))}>{t('board.topicForm.head')}</button>
    </RailMenu>
  )
}

function Waiting({ board, group }: { board: Board; group: BoardGroup }) {
  const t = useT()
  const count = group.open ? 0 : group.items.filter((i) => boardItemWaitsForUser(board, i)).length
  if (!count) return null
  const name = `${t('board.filter.review')} · ${count}`
  return (
    <span className="bd-gwait" role="img" aria-label={name} data-tip={name}>
      <BoardGlyph kind="eye" />
      {count}
    </span>
  )
}

const tipOf = (board: Board, { topic, stage }: BoardGroup, t: ReturnType<typeof useT>): string | undefined =>
  topic ? `${topic.name} · ${boardDoneWords(t, boardTopicCount(board, topic.id))}` : stage?.description

export interface BoardGroupHeadProps {
  board: Board
  group: BoardGroup
  foldable: boolean
}

export function BoardGroupHead({ board, group, foldable }: BoardGroupHeadProps) {
  const t = useT()
  const s = useBoardHost().store.getState
  const [menu, setMenu] = useState<MenuPos | null>(null)
  const openItem = useBoard((st) => st.boardItemOpen)
  const { status } = useBoardFilter(board)
  const { key, topic, stage, items, open } = group
  const count = items.length
  const name = topic?.name ?? stage?.name ?? t('board.topic.none')
  const fold = (): void => void s().actOnBoard({ op: 'show_list', heads: { [key]: !open } })
  const keys = (e: KeyboardEvent<HTMLElement>): void => {
    if (topic && isMenuKey(e)) {
      e.preventDefault()
      return setMenu(formAt(e.currentTarget, true))
    }
    if ((e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    if (open === (e.key === 'ArrowLeft')) fold()
  }
  const showMenu = (e: MouseEvent): void => {
    if (!topic) return
    e.preventDefault()
    setMenu({ x: e.clientX, y: e.clientY })
  }
  const props = {
    className: cx('bd-ghead', !open && items.some((i) => i.number === openItem) && 'holds'),
    'data-tip': tipOf(board, group, t) ?? name,
    onContextMenu: showMenu
  }
  const body = (
    <>
      <BoardHeadGlyph kind={open ? 'chevron' : 'next'} />
      {!stage && (topic ? <BoardTopicMark topic={topic} /> : <span className="bd-topic-mark" />)}
      <span className="nm">{name}</span>
      {stage?.review && <BoardGate stage={stage} />}
      <span className="bd-gend">
        <Waiting board={board} group={group} />
        <span className={cx('n', count > 0 && statusInk(status))}>{count}</span>
      </span>
    </>
  )
  return (
    <>
      {foldable && count > 0 ? (
        <button {...props} aria-expanded={open} onClick={fold} onKeyDown={keys}>
          {body}
        </button>
      ) : (
        <div {...props}>{body}</div>
      )}
      {menu && topic && <GroupMenu board={board} topic={topic} pos={menu} onClose={() => setMenu(null)} />}
    </>
  )
}
