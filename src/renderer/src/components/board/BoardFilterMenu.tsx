// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useState } from 'react'
import type { Board } from '@shared/protocol'
import { boardTopicById } from '@shared/board/board-read'
import { useT } from '../../i18n'
import { RailMenu, type MenuPos } from '../sidebar/RailMenu'
import { NO_BOARD_FILTER, NO_TOPIC, boardFilterCount, boardHolderKey, boardHolders, boardWouldShow, type BoardFilter } from './board-filter'
import { useBoardFilter, useNarrowBoard } from './board-layout'
import { BoardMenuChoice, BoardMenuInto, BoardMenuStep } from './BoardMenuStep'
import { BoardTopicPicker } from './BoardTopicPicker'

type Listed = 'stageId' | 'typeId' | 'holder'
type Step = 'topic' | Listed

interface Choice {
  readonly value: string
  readonly label: string
}

function useChoices(board: Board): Record<Listed, Choice[]> {
  const t = useT()
  return {
    stageId: board.stages.map((stage) => ({ value: stage.id, label: stage.name })),
    typeId: board.types.map((type) => ({ value: type.id, label: type.name })),
    holder: boardHolders(board).map((h) => ({ value: boardHolderKey(h), label: h.kind === 'user' ? t('board.you') : h.name }))
  }
}

export interface BoardFilterMenuProps {
  board: Board
  pos: MenuPos
  inside: React.RefObject<HTMLElement | null>
  onClose: () => void
}

function TopicStep({ board, onClose }: Pick<BoardFilterMenuProps, 'board' | 'onClose'>) {
  const t = useT()
  const filter = useBoardFilter(board)
  const picked = filter.topicId
  const narrow = useNarrowBoard(board)
  const pick = (topicId: string | null): void => {
    onClose()
    narrow({ topicId: topicId === picked ? null : topicId })
  }
  return (
    <BoardTopicPicker board={board} picked={picked ?? undefined} countOf={(topicId) => boardWouldShow(board, filter, { topicId })} onPick={pick}>
      <BoardMenuChoice on={!picked} label={t('board.filter.any')} pick={() => pick(null)} />
    </BoardTopicPicker>
  )
}

export function BoardFilterMenu({ board, pos, inside, onClose }: BoardFilterMenuProps) {
  const t = useT()
  const filter = useBoardFilter(board)
  const narrow = useNarrowBoard(board)
  const [step, setStep] = useState<Step | null>(null)
  const choices = useChoices(board)
  const names: Record<Step, string> = {
    topic: t('board.filter.topic'),
    stageId: t('board.filter.stage'),
    typeId: t('board.filter.type'),
    holder: t('board.filter.session')
  }
  const picked = (key: Listed): string | undefined => choices[key].find((c) => c.value === filter[key])?.label
  const flip = (key: 'status' | Listed, value: string): void => narrow({ [key]: filter[key] === value ? null : value } as Partial<BoardFilter>)
  const into = (key: Step, value: string | undefined) => <BoardMenuInto label={names[key]} value={value} onOpen={() => setStep(key)} />
  return (
    <RailMenu key={step ?? 'all'} pos={pos} onClose={onClose} beside alsoInside={[inside]} className="ctx-menu bd-menu bd-filter">
      {step ? (
        <BoardMenuStep label={names[step]} onBack={() => setStep(null)}>
          {step === 'topic' ? (
            <TopicStep board={board} onClose={onClose} />
          ) : (
            <div className="bd-picks">
              <BoardMenuChoice on={!filter[step]} label={t('board.filter.any')} pick={() => narrow({ [step]: null })} />
              {choices[step].map((c) => (
                <BoardMenuChoice
                  key={c.value}
                  on={filter[step] === c.value}
                  label={c.label}
                  count={step === 'stageId' ? boardWouldShow(board, filter, { stageId: c.value }) : undefined}
                  pick={() => flip(step, c.value)}
                />
              ))}
            </div>
          )}
        </BoardMenuStep>
      ) : (
        <>
          <BoardMenuChoice on={filter.status === 'waiting'} label={t('board.filter.review')} pick={() => flip('status', 'waiting')} />
          <div className="rail-div" />
          {board.topics.length > 0 && into('topic', filter.topicId === NO_TOPIC ? t('board.topic.none') : boardTopicById(board, filter.topicId)?.name)}
          {!filter.closed && into('stageId', picked('stageId'))}
          {into('typeId', picked('typeId'))}
          {into('holder', picked('holder'))}
          {boardFilterCount(filter) > 0 && (
            <>
              <div className="rail-div" />
              <button
                onClick={() => {
                  onClose()
                  narrow(NO_BOARD_FILTER)
                }}
              >
                {t('board.filter.clearAll')}
              </button>
            </>
          )}
        </>
      )}
    </RailMenu>
  )
}
