// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { chordMatches, fromDomEvent, type Chord } from '@shared/shortcuts/chord'
import { platform } from '../lib/chords'
import { isComposing, isFieldTarget, keyLetter } from '../lib/keyboard'
import type { MapState } from './map-state'
import { mapState } from './map-store'

export const MAP_KEYS = {
  draw: { key: 'g' },
  takeOff: { key: 'Backspace' },
  zoomIn: { key: '+' },
  zoomOut: { key: '-' },
  fit: { key: '0' },
  undo: { key: 'z', accel: true },
  list: { key: '?' }
} as const satisfies Record<string, Chord>

type Run = (s: MapState) => void

const zoomIn: Run = (s) => s.canvas?.zoom('in')
const zoomOut: Run = (s) => s.canvas?.zoom('out')

const PLAIN: Record<string, Run> = {
  g: (s) => s.beginDrawing(),
  '?': (s) => s.setKeys(!s.keys),
  '0': (s) => s.canvas?.fit(),
  '+': zoomIn,
  '=': zoomIn,
  '-': zoomOut,
  _: zoomOut
}

export function onMapKey(e: React.KeyboardEvent<HTMLElement>): void {
  if (e.defaultPrevented || isComposing(e) || isFieldTarget(e.target) || !e.currentTarget.contains(e.target as Node)) return
  const s = mapState()
  if (chordMatches(MAP_KEYS.undo, fromDomEvent(e), platform())) {
    e.preventDefault()
    return void s.undo()
  }
  const run = e.metaKey || e.ctrlKey || e.altKey || !s.shown.boxes.length ? undefined : PLAIN[keyLetter(e)]
  if (!run) return
  e.preventDefault()
  run(s)
}
