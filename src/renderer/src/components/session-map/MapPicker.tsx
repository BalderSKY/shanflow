// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useRef, useState, type KeyboardEvent, type RefObject } from 'react'
import { BUSIEST_TO_ADD } from '@shared/session-map/map-limits'
import { isOnMap } from '@shared/session-map/map-rules'
import { useT } from '../../i18n'
import { Button } from '../controls'
import { FilterField } from '../lib/FilterField'
import { isComposing } from '../lib/keyboard'
import { closeToButton, roveMenu } from '../lib/menu-nav'
import { RailMenu, type MenuPos } from '../sidebar/RailMenu'
import { focusMap } from './map-focus'
import { nameIn } from './map-facts'
import { mapState, useSessionMap } from './map-store'

function underRight(anchor: HTMLElement): MenuPos {
  const { right, bottom } = anchor.getBoundingClientRect()
  return { x: right, y: bottom + 4 }
}

function add(sessionId: string): void {
  focusMap()
  void mapState().addSession(sessionId)
}

function onKeys(e: KeyboardEvent<HTMLElement>): void {
  const [field, ...rows] = e.currentTarget.querySelectorAll<HTMLElement>('input, .smap-pick')
  if (e.key === 'Enter' && e.target === field && !isComposing(e)) {
    e.preventDefault()
    rows[0]?.click()
  } else roveMenu(e, [field!, ...rows])
}

function AddBusiest() {
  const t = useT()
  const counting = useSessionMap((s) => s.totals === null)
  const allThere = useSessionMap((s) => s.ranking.slice(0, BUSIEST_TO_ADD).every((id) => isOnMap(s.shown, id)))
  if (allThere) return null
  const addThem = (): void => {
    focusMap()
    void mapState().addBusiest()
  }
  return (
    <Button tip={t('session-map.empty.busiestTip')} disabled={counting} onClick={addThem}>
      {t('session-map.add.busiest')}
    </Button>
  )
}

function Matches({ query }: { query: string }) {
  const t = useT()
  const shown = useSessionMap((s) => s.shown)
  const ranking = useSessionMap((s) => s.ranking)
  const sessions = useSessionMap((s) => s.sessions)
  const totals = useSessionMap((s) => s.totals)
  const wanted = query.trim().toLowerCase()
  const found = ranking
    .filter((id) => !isOnMap(shown, id))
    .map((id) => ({ id, name: nameIn(sessions, id) }))
    .filter(({ name }) => name.toLowerCase().includes(wanted))
  return (
    <div className="smap-picks">
      {found.map(({ id, name }) => (
        <button key={id} type="button" className="smap-pick" onClick={() => add(id)}>
          <span className="nm">{name}</span>
          <span className="num">{totals ? t.number(totals.session(id)) : t('session-map.count.pending')}</span>
        </button>
      ))}
      {!found.length && <p className="smap-none">{t('session-map.add.none')}</p>}
    </div>
  )
}

export function MapPicker({ anchor }: { anchor: RefObject<HTMLElement | null> }): React.JSX.Element {
  const t = useT()
  const list = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const [pos] = useState(() => underRight(anchor.current!))
  const close = (): void => closeToButton(list.current, anchor.current, () => mapState().setPicker(false))
  return (
    <RailMenu pos={pos} beside menuRef={list} alsoInside={[anchor]} onClose={close} className="smap-picker">
      <div role="dialog" aria-label={t('session-map.head.add')} onKeyDown={onKeys}>
        <FilterField icon autoFocus aria-label={t('session-map.add.find')} placeholder={t('session-map.add.find')} value={query} onChange={(e) => setQuery(e.target.value)} />
        <Matches query={query} />
        <AddBusiest />
      </div>
    </RailMenu>
  )
}
