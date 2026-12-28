// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Board, BoardItem } from '@shared/protocol'
import { useBoard } from '../board-host'
import { useT } from '../../../i18n'
import { Button } from '../../controls'
import { focusNextItem } from '../board-open'
import { boardSendBackKey, useBoardItemDraft } from './board-item-draft'
import { boardItemNow } from './board-item-facts'
import { BoardItemAsk } from './BoardItemAsk'

export function BoardItemReview({ board, item }: { board: Board; item: BoardItem }) {
  const t = useT()
  const actOnBoard = useBoard((s) => s.actOnBoard)
  const { is, who } = boardItemNow(board, { ...item, hold: undefined })
  const tell = who?.kind === 'session' ? who.name : undefined
  const itemNumber = item.number
  const draftKey = boardSendBackKey(item)
  const draft = useBoardItemDraft(draftKey)
  if (item.closed || is !== 'waiting' || (item.hold && !draft)) return null
  return (
    <BoardItemAsk
      item={item}
      draftKey={draftKey}
      open={t('board-item.review.sendBackOpen')}
      ask={tell ? t('board-item.review.fieldFor', { name: tell }) : t('board-item.review.field')}
      send={t('board-item.review.sendBack')}
      tip={tell ? t('board-item.review.sendBackTell', { name: tell }) : t('board-item.review.sendBack')}
      over={item.hold && t('board-item.hold.cantSend')}
      onSent={focusNextItem}
      command={(comment) => ({ op: 'send_back', itemNumber, comment })}
    >
      <Button
        variant="primary"
        tip={tell ? t('board-item.review.approveTell', { name: tell }) : t('board-item.review.approve')}
        onClick={() => void actOnBoard({ op: 'approve', itemNumber }).then((ok) => ok && focusNextItem())}
      >
        {t('board-item.review.approve')}
      </Button>
    </BoardItemAsk>
  )
}
