// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useT } from '../../i18n'
import { IconButton } from '../controls'
import { Search } from '../icons'
import { keyTip } from '../lib/chords'
import { FilterField } from '../lib/FilterField'
import { useTitleFilter } from '../lib/useTitleFilter'
import { inReadingOrder } from './geometry/neighbours'
import { titleMatches } from './map-facts'
import { useMapHost } from './map-host'
import { mapState, useSessionMap } from './map-store'

const LEAST_TO_FILTER = 2

function toFirstMatch(): void {
  const { shown, canvas } = mapState()
  const found = titleMatches(mapState())
  const first = inReadingOrder(shown.boxes).find((box) => !found || found.has(box.sessionId))
  if (first) canvas?.reveal(first.sessionId)
}

export function MapTitleFilter() {
  const t = useT()
  const host = useMapHost()
  const query = useSessionMap((s) => s.query)
  const setQuery = useSessionMap((s) => s.setQuery)
  const offered = useSessionMap((s) => s.shown.boxes.length >= LEAST_TO_FILTER)
  const inDock = useSessionMap((s) => s.placement === 'dock')
  const { open, button, field } = useTitleFilter({
    query,
    setQuery,
    holdsFind: () => offered && (inDock ? !!document.activeElement?.closest('.smap-shell') : !host.covered()),
    toFirstMatch
  })
  const name = t('board.head.byTitle')
  if (!offered && !query) return null
  if (!open)
    return (
      <IconButton small variant="ghost" className="smap-act" label={name} {...keyTip('find')} {...button}>
        <Search />
      </IconButton>
    )
  return <FilterField icon className="head-find" aria-label={name} placeholder={t('board.head.byTitleHint')} {...field} />
}
