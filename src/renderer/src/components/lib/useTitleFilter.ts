// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useRef, useState, type ComponentProps, type KeyboardEvent, type RefObject } from 'react'
import { flushSync } from 'react-dom'
import { focusFindField, useFindTarget } from '../../shortcuts/findTargets'
import type { FilterField } from './FilterField'
import { isComposing } from './keyboard'
import { onEscape } from './overlay/escape'

export interface TitleFilterOf {
  readonly query: string
  setQuery(query: string): void
  holdsFind(): boolean
  toFirstMatch(): void
}

export interface TitleFilter {
  readonly open: boolean
  readonly button: { ref: RefObject<HTMLButtonElement | null>; onClick(): void }
  readonly field: Pick<ComponentProps<typeof FilterField>, 'ref' | 'value' | 'onChange' | 'onClear' | 'onBlur' | 'onKeyDown'>
}

export function useTitleFilter({ query, setQuery, holdsFind, toFirstMatch }: TitleFilterOf): TitleFilter {
  const [opened, setOpened] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const hasText = query.trim() !== ''
  const open = (): void => {
    flushSync(() => setOpened(true))
    focusFindField(input.current)
  }
  const close = (): void => {
    flushSync(() => {
      setQuery('')
      setOpened(false)
    })
    button.current?.focus()
  }
  const leave = (): void => {
    if (!document.hasFocus()) return
    setOpened(false)
    if (!hasText) setQuery('')
  }
  const down = (e: KeyboardEvent): void => {
    if (isComposing(e)) return
    e.preventDefault()
    toFirstMatch()
  }
  useFindTarget({ holds: holdsFind, isOpen: () => false, open, next: () => {}, prev: () => {} })
  return {
    open: opened || hasText,
    button: { ref: button, onClick: open },
    field: {
      ref: input,
      value: query,
      onChange: (e) => setQuery(e.target.value),
      onClear: close,
      onBlur: leave,
      onKeyDown: (e) => (e.key === 'ArrowDown' ? down(e) : onEscape(close)(e))
    }
  }
}
