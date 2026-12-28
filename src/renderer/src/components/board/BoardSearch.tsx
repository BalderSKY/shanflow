// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useRef, type KeyboardEvent } from 'react'
import { flushSync } from 'react-dom'
import type { Board } from '@shared/protocol'
import { useT } from '../../i18n'
import { focusFindField, useFindTarget } from '../../shortcuts/findTargets'
import { keyTip } from '../lib/chords'
import { FilterField } from '../lib/FilterField'
import { isComposing } from '../lib/keyboard'
import { onEscape } from '../lib/overlay/escape'
import { boardFilterHasText } from './board-filter'
import { useBoard } from './board-host'
import { useBoardLayout, useNarrowBoard } from './board-layout'
import { firstBoardEntry, firstBoardStop } from './board-open'
import { BoardHeadGlyph } from './BoardGlyphs'

const field = (): HTMLInputElement | null => document.querySelector<HTMLInputElement>('.bd-find input')

export function boardHoldsFocus(inside: HTMLElement | null): boolean {
  const panel = inside?.closest('.board-panel')
  return !panel || panel.contains(document.activeElement)
}

export function openBoardSearch(setSearching: (on: boolean) => void): void {
  flushSync(() => setSearching(true))
  focusFindField(field())
}

export function BoardSearchButton({ board }: { board: Board }) {
  const t = useT()
  const ref = useRef<HTMLButtonElement>(null)
  const { searching: opened, setSearching } = useBoardLayout()
  const searching = useBoard((s) => boardFilterHasText(s.boardFilter)) || opened
  const narrow = useNarrowBoard(board)
  const open = (): void => openBoardSearch(setSearching)
  const flip = (): void => {
    if (!searching) return open()
    narrow({ query: '' })
    setSearching(false)
  }
  useFindTarget({ holds: () => boardHoldsFocus(ref.current), isOpen: () => searching, open, next: () => {}, prev: () => {} })
  const name = t('board.head.byTitle')
  return (
    <button ref={ref} className={`ico-btn bd-ib bd-search-open${searching ? ' on' : ''}`} aria-label={name} data-tip={name} {...keyTip('find')} aria-expanded={searching} onClick={flip}>
      <BoardHeadGlyph kind="find" />
    </button>
  )
}

export function BoardSearchField({ board }: { board: Board }) {
  const t = useT()
  const query = useBoard((s) => s.boardFilter.query)
  const empty = useBoard((s) => !boardFilterHasText(s.boardFilter))
  const { setSearching, openItem } = useBoardLayout()
  const narrow = useNarrowBoard(board)
  const clear = (): void => {
    if (!empty) return narrow({ query: '' })
    flushSync(() => {
      narrow({ query: '' })
      setSearching(false)
    })
    document.querySelector<HTMLElement>('.bd-search-open')?.focus()
  }
  const keys = (e: KeyboardEvent): void => {
    if (isComposing(e)) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      return firstBoardStop()?.focus()
    }
    if (e.key !== 'Enter') return onEscape(clear)(e)
    e.preventDefault()
    const first = firstBoardEntry()
    if (first) openItem(Number(first.dataset['n']))
  }
  return (
    <FilterField
      icon
      className="bd-find"
      aria-label={t('board.head.byTitle')}
      placeholder={t('board.head.byTitleHint')}
      value={query}
      onChange={(e) => narrow({ query: e.target.value })}
      onClear={() => narrow({ query: '' })}
      onFocus={() => setSearching(true)}
      onBlur={() => document.hasFocus() && setSearching(false)}
      onKeyDown={keys}
    />
  )
}
