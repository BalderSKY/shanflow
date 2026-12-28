// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useT } from '../../../i18n'
import { MapArrowIcon } from '../../icons'
import { nameIn } from '../map-facts'
import { useSessionMap } from '../map-store'

export function Direction({ from, to }: { from: string; to: string }) {
  const t = useT()
  const fromName = useSessionMap((s) => nameIn(s.sessions, from))
  const toName = useSessionMap((s) => nameIn(s.sessions, to))
  return (
    <div className="smap-dir" role="img" aria-label={t('session-map.panel.direction', { from: fromName, to: toName })}>
      <span>{fromName}</span>
      <MapArrowIcon />
      <span>{toName}</span>
    </div>
  )
}
