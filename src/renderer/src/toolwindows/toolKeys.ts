// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useEffect } from 'react'
import { chordMatches, fromDomEvent } from '@shared/shortcuts/chord'
import { chordsFor, shortcut } from '@shared/shortcuts/registry'
import { platform } from '../components/lib/chords'
import { openFocusedFind } from '../shortcuts/findTargets'

type Press = Pick<KeyboardEvent, 'key' | 'code' | 'metaKey' | 'ctrlKey' | 'shiftKey' | 'altKey'>

export function pressed(id: string, e: Press): boolean {
  const def = shortcut(id)
  const p = platform()
  return !!def && chordsFor(def, p).some((c) => chordMatches(c, fromDomEvent(e), p))
}

export function useToolFindKey(): void {
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (!e.defaultPrevented && pressed('find', e) && openFocusedFind()) e.preventDefault()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])
}
