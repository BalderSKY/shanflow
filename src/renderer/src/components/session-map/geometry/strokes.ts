// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { MapPair, MapPairKind } from '@shared/session-map/map-pairs'
import { QUIET_BELOW_MESSAGES } from '@shared/session-map/map-limits'
import type { LineEnd } from './routes'

const THINNEST = 1
const THICKEST = 4.4
const UNCOUNTED = 1.7
const DOT_RADIUS = 3

const DASHES: Partial<Record<MapPairKind, string>> = { unused: '6 5', new: '1 5' }

export const dashOf = (kind: MapPairKind): string | undefined => DASHES[kind]

export const busiestCount = (pairs: readonly MapPair[]): number => Math.max(1, ...pairs.map((pair) => pair.messages ?? 0))

export const lineWeight = (messages: number | null, busiest: number): number =>
  messages ? THINNEST + (THICKEST - THINNEST) * Math.sqrt(Math.min(1, messages / busiest)) : UNCOUNTED

export const isQuiet = (pair: MapPair): boolean => pair.kind === 'plain' && (pair.messages ?? 0) < QUIET_BELOW_MESSAGES

export const arrowheadPath = ({ x, y, side }: LineEnd): string => `M${x + side} ${y}l${side * 10} -5.5v11z`

export const endDot = ({ x, y, side }: LineEnd): { cx: number; cy: number; r: number } => ({ cx: x + side * 2, cy: y, r: DOT_RADIUS })
