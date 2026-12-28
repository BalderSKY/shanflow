// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { SessionMapGuideline } from '@shared/protocol'
import { useT } from '../../../i18n'
import { isJustNow, wordsAgo } from '../../lib/rel-time'
import { useNow } from '../../lib/useNow'
import { nameIn } from '../map-facts'
import { useSessionMap } from '../map-store'

export function Author({ guideline: { by, saidAt } }: { guideline: SessionMapGuideline }) {
  const t = useT()
  const now = useNow()
  const name = useSessionMap((s) => (by.kind === 'session' ? nameIn(s.sessions, by.sessionId) || by.name : null))
  const ago = isJustNow(saidAt, now) ? t('session-map.panel.justNow') : wordsAgo(t, saidAt, now)
  return (
    <div className="smap-author" data-tip={t.date(saidAt, { dateStyle: 'medium', timeStyle: 'short' })}>
      {name === null ? t('session-map.panel.byYou', { age: ago }) : t('session-map.panel.by', { name, age: ago })}
    </div>
  )
}
