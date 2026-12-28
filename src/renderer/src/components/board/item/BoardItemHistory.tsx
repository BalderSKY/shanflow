// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useEffect, useState } from 'react'
import type { BoardHistoryLine, BoardItem } from '@shared/protocol'
import { boardHoldLine } from '@shared/board/board-hold'
import { useBoardHost } from '../board-host'
import { useT } from '../../../i18n'
import { isJustNow, relTime, wordsAgo } from '../../lib/rel-time'
import { trace } from '../../lib/trace'
import { BoardItemEditLine } from './BoardItemEditLine'
import { BoardItemFold, useFirst } from './BoardItemFold'
import { useActorName } from './BoardItemQuote'
import { boardHistoryWords } from './board-history-words'

const LOADED = 200
const SHOWN = 20
const log = trace('board')

function useItemHistory(item: BoardItem): BoardHistoryLine[] {
  const host = useBoardHost()
  const [lines, setLines] = useState<BoardHistoryLine[]>([])
  const { id, updatedAt } = item
  useEffect(() => {
    let live = true
    log('item.history', { itemId: id, updatedAt })
    void host.history(id, LOADED).then((next) => live && setLines(next))
    return () => {
      live = false
    }
  }, [host, id, updatedAt])
  return lines
}

function Said({ line }: { line: BoardHistoryLine }) {
  const t = useT()
  const who = useActorName()(line.actor)
  if (line.was) return <BoardItemEditLine who={who} was={line.was} />
  if (line.types) return <span>{`${who} · ${t('board-item.history.type', line.types)}`}</span>
  const hold = boardHoldLine(line)
  const did = hold ? t(`board-item.history.hold.${hold}`) : boardHistoryWords(t, line.action)
  const images = line.images ? ` · ${t('board-item.history.images', { count: line.images })}` : ''
  return <span>{`${who} · ${did}${hold && line.detail ? `: ${line.detail}` : ''}${images}`}</span>
}

function HistoryLines({ lines, now }: { lines: readonly BoardHistoryLine[]; now: number }) {
  const [rows, showAll] = useFirst(lines, SHOWN)
  return (
    <>
      <div className="bdi-hlines">
        {rows.map((line, i) => (
          <div key={`${line.at}-${lines.length - i}`} className="bdi-h" data-tip={boardHoldLine(line) ? undefined : line.detail}>
            <span className="bdi-t">{relTime(line.at, now)}</span>
            <Said line={line} />
          </div>
        ))}
      </div>
      {showAll}
    </>
  )
}

export function BoardItemHistory({ item, now }: { item: BoardItem; now: number }) {
  const t = useT()
  const lines = useItemHistory(item)
  const [open, setOpen] = useState(false)
  const newest = lines[0]
  if (!newest) return null
  return (
    <section className="bdi-hist">
      <div className="bdi-histline">
        <BoardItemFold open={open} onClick={() => setOpen(!open)}>
          <span>
            {t('board-item.history.title')} <span className="bdi-m">{lines.length}</span>
          </span>
        </BoardItemFold>
        <span className="bdi-m" data-tip={t.date(newest.at, { dateStyle: 'medium', timeStyle: 'short' })}>
          {isJustNow(newest.at, now) ? t('board-item.history.updatedNow') : t('board-item.history.updated', { when: wordsAgo(t, newest.at, now) })}
        </span>
      </div>
      {open && <HistoryLines lines={lines} now={now} />}
    </section>
  )
}
