// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { SessionMapGuideline } from '@shared/protocol'
import { useT } from '../../../i18n'
import { Button, IconButton } from '../../controls'
import { Edit, Plus, Trash } from '../../icons'
import { mapState, useSessionMap } from '../map-store'
import { Author } from './Author'
import { Direction } from './Direction'

function removeGuideline(button: HTMLElement, { from, to }: SessionMapGuideline): void {
  button.closest<HTMLElement>('.smap-panel')!.focus({ preventScroll: true })
  void mapState().unguide(from, to)
}

function Words({ guideline }: { guideline: SessionMapGuideline }) {
  const t = useT()
  const { from, to, words } = guideline
  return (
    <>
      <div className="smap-row">
        <div className="smap-words">{words}</div>
        <IconButton small variant="ghost" label={t('session-map.panel.edit')} onClick={() => mapState().editGuideline(from, to)}>
          <Edit />
        </IconButton>
        <IconButton small variant="ghost" label={t('session-map.panel.remove')} onClick={(e) => removeGuideline(e.currentTarget, guideline)}>
          <Trash />
        </IconButton>
      </div>
      <Author guideline={guideline} />
    </>
  )
}

export function GuidelineWay({ from, to }: { from: string; to: string }) {
  const t = useT()
  const guideline = useSessionMap((s) => s.shown.guidelines.find((g) => g.from === from && g.to === to))
  const sent = useSessionMap((s) => s.totals && s.totals.sent(from, to))
  return (
    <div className="smap-rule">
      <div className="smap-way">
        <Direction from={from} to={to} />
        <strong>{sent === null ? t('session-map.count.pending') : t.number(sent)}</strong>
      </div>
      {guideline ? (
        <Words guideline={guideline} />
      ) : (
        <Button small variant="ghost" className="smap-addrule" onClick={() => mapState().editGuideline(from, to)}>
          <Plus />
          {t('session-map.panel.add')}
        </Button>
      )}
    </div>
  )
}
