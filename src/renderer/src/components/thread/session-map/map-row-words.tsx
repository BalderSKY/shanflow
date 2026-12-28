// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { Fragment, type ReactNode } from 'react'
import type { MapCallChange, MapCallNotMade } from '@shared/session-map/map-call-text'
import type { T } from '../../../i18n'
import { FactDot } from '../../lib/FactDot'
import { assertNever } from '../../lib/assertNever'
import type { MapGuidelineChange, MapUpdateFacts } from './map-row-lines'

const facts = (parts: readonly string[]): ReactNode =>
  parts.map((part, i) => (
    <Fragment key={i}>
      {i > 0 && <FactDot />}
      {part}
    </Fragment>
  ))

const counted = (sentence: string, counts: readonly string[]): ReactNode => (
  <>
    {sentence}
    <span className="smt-tail">
      <FactDot />
      {facts(counts)}
    </span>
  </>
)

export const pairWords = (t: T, { from, to }: MapGuidelineChange): string => t('session-map.row.pair', { from: from.name, to: to.name })

function changeWords(t: T, change: MapCallChange): ReactNode {
  switch (change.kind) {
    case 'added':
      return t('session-map.row.addedSession', { name: change.session.name })
    case 'marked':
    case 'unmarked':
      return t(`session-map.row.${change.kind}`, { name: change.session.name })
    case 'taken_off':
      return t('session-map.row.tookOff', { name: change.session.name })
    case 'guideline_added':
      return facts([t('session-map.row.added'), pairWords(t, change), change.words])
    case 'guideline_changed':
      return facts([t('session-map.row.changed'), pairWords(t, change), change.words])
    case 'guideline_removed':
      return facts([t('session-map.row.removed'), pairWords(t, change), change.words])
    default:
      return assertNever(change)
  }
}

export const readWords = (t: T, { sessions, guidelines }: { sessions: number; guidelines: number }): ReactNode =>
  counted(t('session-map.row.read'), [t('session-map.count.sessions', { n: sessions }), t('session-map.count.guidelines', { n: guidelines })])

export function updateWords(t: T, { changes, notMade }: MapUpdateFacts): ReactNode {
  const [only] = changes
  if (changes.length === 1 && only && !notMade.length) return changeWords(t, only)
  const unmade = notMade.length ? [t('session-map.row.notMade', { n: notMade.length })] : []
  return counted(t(changes.length ? 'session-map.row.updated' : 'session-map.title'), [t('session-map.count.changes', { n: changes.length }), ...unmade])
}

function eitherOf(t: T, names: readonly string[]): string {
  const last = names[names.length - 1] ?? ''
  return names.length > 1 ? t('session-map.notMade.or', { names: names.slice(0, -1).join(', '), last }) : last
}

export function whyNotMade(t: T, { reason, names, asked = '', close }: MapCallNotMade): string {
  if (reason !== 'unknown_session') return t(`session-map.notMade.${reason}`, { names: names.join(' → ') })
  if (!close.length) return t('session-map.notMade.unknown', { asked })
  return t('session-map.notMade.close', { asked, names: eitherOf(t, close.map((s) => s.name)) })
}
