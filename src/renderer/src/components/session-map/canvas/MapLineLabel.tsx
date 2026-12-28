// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { memo } from 'react'
import { useT, type T } from '../../../i18n'
import { cx } from '../../controls/Button'
import { isQuiet } from '../geometry/strokes'
import type { MapLine } from '../geometry/map-lines'
import { nameIn } from '../map-facts'
import type { MapSession } from '../map-state'
import { useSessionMap } from '../map-store'
import { isSameLine } from './same-line'

function linePhrases(t: T, sessions: readonly MapSession[], { pair, label }: MapLine): { name: string; tip: string } {
  const messages = pair.messages === null ? label.count : t('session-map.count.messages', { n: pair.messages })
  const whose = t('session-map.line.pair', { a: nameIn(sessions, pair.a), b: nameIn(sessions, pair.b), messages, kind: t(`session-map.kind.${pair.kind}`) })
  const words = pair.guidelines.map(({ from, to, words }) => t('session-map.line.guideline', { from: nameIn(sessions, from), to: nameIn(sessions, to), words }))
  return { name: [whose, ...words].join(' · '), tip: words.join(' / ') || whose }
}

export const MapLineLabel = memo(function MapLineLabel({ line, tone }: { line: MapLine; tone: 'hot' | 'dim' | undefined }) {
  const t = useT()
  const sessions = useSessionMap((s) => s.sessions)
  const { pair, label } = line
  const { name, tip } = linePhrases(t, sessions, line)
  return (
    <button type="button" tabIndex={-1} className={cx('smap-tag', pair.kind, isQuiet(pair) && 'quiet', tone)} data-line={pair.id} data-tip={tip} aria-label={name} style={{ left: label.x, top: label.y }}>
      {label.count}
      {label.words.length > 0 && (
        <span className={`smap-notes ${label.layout}`}>
          {label.words.map(({ text, arrow }, i) => (
            <span key={i} className="smap-say">
              <i>{arrow}</i>
              <span>{text}</span>
            </span>
          ))}
        </span>
      )}
    </button>
  )
}, isSameLine)
