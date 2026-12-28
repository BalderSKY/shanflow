// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useId, useState, type FormEvent } from 'react'
import { GUIDELINE_MAX_CHARS } from '@shared/session-map/map-limits'
import { guidelineWordsRefusal } from '@shared/session-map/map-rules'
import { useT } from '../../../i18n'
import { Button, Field } from '../../controls'
import { mapState, useSessionMap } from '../map-store'
import { Direction } from './Direction'
import { PanelHead } from './PanelHead'

export function GuidelineForm({ from, to }: { from: string; to: string }) {
  const t = useT()
  const field = useId()
  const old = useSessionMap((s) => s.shown.guidelines.find((g) => g.from === from && g.to === to)?.words)
  const [words, setWords] = useState(old ?? '')
  const save = (e: FormEvent): void => {
    e.preventDefault()
    void mapState().guide(from, to, words)
  }
  return (
    <>
      <PanelHead>{t(old === undefined ? 'session-map.form.new' : 'session-map.form.edit')}</PanelHead>
      <form className="smap-detail smap-form" onSubmit={save}>
        <Direction from={from} to={to} />
        <label htmlFor={field}>{t('session-map.form.words')}</label>
        <Field id={field} required maxLength={GUIDELINE_MAX_CHARS} autoComplete="off" placeholder={t('session-map.form.hint')} value={words} onChange={(e) => setWords(e.target.value)} />
        <p className="smap-advice">{t('session-map.panel.advice')}</p>
        <div className="smap-formacts">
          <Button onClick={() => mapState().closePanel()}>{t('common.cancel')}</Button>
          <Button variant="primary" submit disabled={guidelineWordsRefusal(words) !== undefined}>
            {t('session-map.form.save')}
          </Button>
        </div>
      </form>
    </>
  )
}
