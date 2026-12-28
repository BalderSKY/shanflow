// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { Board, BoardTopic } from '@shared/protocol'
import { useT } from '../../i18n'
import { Field } from '../controls'
import { Tick } from '../sidebar/menu-glyphs'
import { BoardTopicMark } from './marks/BoardTopicMark'
import { BOARD_TOPIC_SEARCH_FROM, boardTopicList, type BoardTopicRow } from './board-topic-list'

function TopicRow({ topic, count, on, pick }: { topic: BoardTopic; count: number; on: boolean; pick: () => void }) {
  return (
    <button role="menuitemcheckbox" aria-checked={on} onClick={pick}>
      <BoardTopicMark topic={topic} />
      <span className="bd-mname">{topic.name}</span>
      <span className="bd-mcount">{count}</span>
      <Tick on={on} />
    </button>
  )
}

export interface BoardTopicPickerProps {
  board: Board
  picked: string | undefined
  countOf?: (topicId: string) => number
  onPick: (topicId: string) => void
  children?: ReactNode
}

export function BoardTopicPicker({ board, picked, countOf, onPick, children }: BoardTopicPickerProps) {
  const t = useT()
  const [query, setQuery] = useState('')
  const [unfolded, setUnfolded] = useState(false)
  const finishedRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (unfolded) finishedRef.current!.querySelector('button')!.focus()
  }, [unfolded])
  const { open, finished } = boardTopicList(board, query)
  const row = ({ topic, count }: BoardTopicRow) => (
    <TopicRow key={topic.id} topic={topic} count={countOf ? countOf(topic.id) : count.total - count.done} on={topic.id === picked} pick={() => onPick(topic.id)} />
  )
  const folded = !unfolded && !query.trim()
  return (
    <>
      {board.topics.length >= BOARD_TOPIC_SEARCH_FROM && (
        <Field className="bd-search" aria-label={t('board.topic.find')} placeholder={t('board.topic.find')} value={query} onChange={(e) => setQuery(e.target.value)} />
      )}
      <div className="bd-picks">
        {!query.trim() && children}
        {open.map(row)}
        {finished.length > 0 && folded && (
          <button role="menuitem" className="bd-mfold" onClick={() => setUnfolded(true)}>
            <span className="bd-topic-mark" />
            {t('board.topic.fold', { count: finished.length })}
          </button>
        )}
        {finished.length > 0 && !folded && (
          <div ref={finishedRef}>
            <div className="bd-mnote">{t('board.topic.finished')}</div>
            {finished.map(row)}
          </div>
        )}
        {!open.length && !finished.length && <div className="bd-mnote">{t('board.filter.noMatches')}</div>}
      </div>
    </>
  )
}
