// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Board } from '@shared/protocol'
import { boardTopicById } from '@shared/board/board-read'
import { useT } from '../../i18n'
import { formAt } from './board-act'
import { NO_TOPIC } from './board-filter'
import { useBoard, useBoardTopicDone } from './board-host'
import { useBoardFilter, useBoardLayout, useNarrowBoard } from './board-layout'
import { BoardGlyph, BoardHeadGlyph } from './BoardGlyphs'
import { BoardProse } from './BoardProse'
import { BoardTopicMark } from './marks/BoardTopicMark'

function AllTopics({ board }: { board: Board }) {
  const t = useT()
  const narrow = useNarrowBoard(board)
  const name = t('board.topic.all')
  return (
    <button className="ico-btn bd-ib bd-all" aria-label={name} data-tip={name} onClick={() => narrow({ topicId: null })}>
      <BoardHeadGlyph kind="x" />
    </button>
  )
}

export function BoardTopicIntro({ board }: { board: Board }) {
  const t = useT()
  const { topicId } = useBoardFilter(board)
  const { columns } = useBoardLayout()
  const setBoardForm = useBoard((s) => s.setBoardForm)
  const done = useBoardTopicDone(topicId ?? '')
  const topic = boardTopicById(board, topicId)
  if (!topic)
    return topicId === NO_TOPIC && columns ? (
      <section className="bd-intro">
        <div className="l">
          <b>{t('board.topic.none')}</b>
          <AllTopics board={board} />
        </div>
      </section>
    ) : null
  const edit = t('board.topicForm.head')
  return (
    <section className="bd-intro" aria-label={topic.name}>
      <div className="l">
        <BoardTopicMark topic={topic} />
        <b data-tip={topic.name}>{topic.name}</b>
        <span className="bd-done">{done}</span>
        <button
          className="ico-btn bd-ib"
          aria-label={edit}
          data-tip={edit}
          onClick={(e) => setBoardForm({ kind: 'edit_topic', topicId: topic.id, at: formAt(e.currentTarget, e.detail === 0) })}
        >
          <BoardGlyph kind="pencil" />
        </button>
        <AllTopics board={board} />
      </div>
      <BoardProse text={topic.description} />
    </section>
  )
}
