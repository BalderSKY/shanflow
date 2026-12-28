// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { memo } from 'react'
import type { Board, BoardItem } from '@shared/protocol'
import { boardStageName, boardTopicOf } from '@shared/board/board-read'
import { useT } from '../../i18n'
import { cx } from '../controls/Button'
import { boardCardMark, boardCardWord, boardTypeTag, type BoardTypeTag } from './board-cards'
import { useLive } from './board-host'
import { BoardBugGlyph } from './BoardGlyphs'
import { BoardStatusMark } from './marks/BoardStatusMark'
import { BoardTopicMark } from './marks/BoardTopicMark'
import { boardStatusKey, useEntryWords } from './useEntryWords'

export interface BoardEntryProps {
  board: Board
  item: BoardItem
  dragging: boolean
  line?: 'before' | 'after' | undefined
  onDragStart: (e: React.DragEvent, item: BoardItem) => void
}

export interface BoardRowProps extends BoardEntryProps {
  selected: boolean
  stage: boolean
  topic: boolean
}

function sameEntry(a: BoardEntryProps & Partial<BoardRowProps>, b: BoardEntryProps & Partial<BoardRowProps>): boolean {
  const keys = ['item', 'dragging', 'line', 'selected', 'stage', 'topic'] as const
  if (keys.some((key) => a[key] !== b[key])) return false
  const [was, is] = [a.board, b.board]
  return was.stages === is.stages && was.types === is.types && boardTopicOf(was, a.item) === boardTopicOf(is, b.item)
}

function useEntryProps({ board, item, dragging, line, onDragStart }: BoardEntryProps, className: string): React.HTMLAttributes<HTMLElement> {
  const words = useEntryWords()(board, item)
  return {
    className: cx('bd-entry', className, dragging && 'dragging', line),
    'data-n': item.number,
    'data-at': item.updatedAt,
    'data-tip': words,
    'aria-label': words,
    tabIndex: 0,
    role: 'button',
    draggable: !item.closed,
    onDragStart: (e: React.DragEvent) => onDragStart(e, item)
  } as React.HTMLAttributes<HTMLElement>
}

function Title({ item, tag, numbered = false }: { item: BoardItem; tag: BoardTypeTag | null; numbered?: boolean }) {
  return (
    <span className="bd-top">
      <span className="bd-ct">
        {numbered && <span className="num">#{item.number} </span>}
        {item.title}
      </span>
      {tag?.kind === 'bug' && (
        <span className="bd-kind" data-tip={tag.name}>
          <BoardBugGlyph />
        </span>
      )}
    </span>
  )
}

const TypeName = ({ tag }: { tag: BoardTypeTag | null }) => (tag?.kind === 'named' ? <span className="bd-tname">{tag.name}</span> : null)

function Holder({ item }: { item: BoardItem }) {
  const t = useT()
  if (!item.holder) return null
  return <span className="bd-who">{item.holder.kind === 'user' ? t('board.you') : item.holder.name}</span>
}

export const BoardCard = memo(function BoardCard(props: BoardEntryProps) {
  const { board, item } = props
  const t = useT()
  const running = useLive(item.holder) === 'run'
  const tag = boardTypeTag(board, item)
  const word = boardCardWord(board, item)
  return (
    <div {...useEntryProps(props, cx('bd-card', word === 'waiting' && 'mine'))}>
      <Title item={item} tag={tag} />
      <span className="bd-attrs">
        <BoardStatusMark {...boardCardMark(board, item, running)} />
        <span className="num">#{item.number}</span>
        <TypeName tag={tag} />
        {word ? <span className={`bd-word${word === 'waiting' ? ' ink-waiting' : ''}`}>{t(`board.status.${word}`)}</span> : <Holder item={item} />}
      </span>
    </div>
  )
}, sameEntry)

export const BoardRow = memo(function BoardRow(props: BoardRowProps) {
  const { board, item, selected, stage } = props
  const t = useT()
  const running = useLive(item.holder) === 'run'
  const tag = boardTypeTag(board, item)
  const waits = boardCardWord(board, item) === 'waiting'
  const topic = props.topic && boardTopicOf(board, item)
  return (
    <div {...useEntryProps(props, 'bd-row')} aria-current={selected || undefined}>
      <BoardStatusMark {...boardCardMark(board, item, running)} />
      <span className="bd-main">
        <Title item={item} tag={tag} numbered />
        <span className="bd-attrs">
          {(waits || item.closed) && <span className={`bd-word${waits ? ' ink-waiting' : ''}`}>{t(boardStatusKey(board, item))}</span>}
          {stage && <span className="bd-stage">{boardStageName(board, item.stageId)}</span>}
          {topic && (
            <span className="bd-on">
              <BoardTopicMark topic={topic} />
              <span>{topic.name}</span>
            </span>
          )}
          <TypeName tag={tag} />
          <Holder item={item} />
        </span>
      </span>
    </div>
  )
}, sameEntry)
