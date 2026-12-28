// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { mapState } from '../map-store'
import type { MapSpot } from './scene'

export const boxAt = (target: Element | null): string | null => target?.closest<HTMLElement>('[data-box]')?.dataset['box'] ?? null

export const lineAt = (target: Element): string | null => target.closest<HTMLElement | SVGElement>('[data-line]')?.dataset['line'] ?? null

export function spotAt(target: Element): MapSpot | null {
  const sessionId = boxAt(target)
  if (sessionId !== null) return { kind: 'box', sessionId }
  const id = lineAt(target)
  const pair = id === null ? undefined : mapState().pairs.find((p) => p.id === id)
  return pair ? { kind: 'pair', a: pair.a, b: pair.b } : null
}
