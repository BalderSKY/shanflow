// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { BoardStageRecord } from '@shared/protocol'
import { useT } from '../../../i18n'
import { BoardProse } from '../BoardProse'
import { boardNoteText } from './board-item-outputs'
import { BoardItemRecord } from './BoardItemRecord'

export interface BoardItemNotesProps {
  itemNumber: number
  record: BoardStageRecord
  stageName: string
}

export function BoardItemNotes({ itemNumber, record, stageName }: BoardItemNotesProps) {
  const t = useT()
  return record.outputs.map(
    (note) =>
      note.kind === 'text' && (
        <BoardItemRecord key={note.n} itemNumber={itemNumber} outputs={[note.n]} remove={t('board-item.note.remove')} className="bdi-nt">
          <BoardProse text={boardNoteText(note.text, stageName)} />
        </BoardItemRecord>
      )
  )
}
