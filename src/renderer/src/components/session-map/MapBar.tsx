// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { hasBothKinds, type MapFilter } from '@shared/session-map/map-pairs'
import { useT } from '../../i18n'
import { Button, Segmented } from '../controls'
import { canLeaveOutHub, nameIn } from './map-facts'
import { mapState, useSessionMap } from './map-store'

export function MapBar() {
  const t = useT()
  const filterable = useSessionMap((s) => hasBothKinds(s.pairs))
  const filter = useSessionMap((s) => s.filter)
  const hub = useSessionMap((s) => (s.hub && canLeaveOutHub(s) ? nameIn(s.sessions, s.hub) : null))
  const withoutHub = useSessionMap((s) => s.withoutHub)
  const { setFilter, setWithoutHub } = mapState()
  return (
    <div className="smap-bar">
      {filterable && (
        <Segmented<MapFilter>
          ariaLabel={t('session-map.bar.show')}
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: t('session-map.filter.all') },
            { value: 'guided', label: t('session-map.filter.guided') },
            { value: 'plain', label: t('session-map.filter.plain') }
          ]}
        />
      )}
      <span className="smap-grow" />
      {hub !== null && (
        <Button small className="smap-without" tip={t('session-map.withoutTip', { name: hub })} aria-pressed={withoutHub} onClick={() => setWithoutHub(!withoutHub)}>
          {t('session-map.without', { name: hub })}
        </Button>
      )}
    </div>
  )
}
