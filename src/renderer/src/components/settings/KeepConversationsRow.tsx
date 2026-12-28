// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useEffect, useState, type ReactNode } from 'react'
import { DEFAULT_KEEP_DAYS, KEEP_FOREVER_DAYS, type ConversationLimits } from '@shared/protocol'
import { useT, type T } from '../../i18n'
import { richT } from '../../i18n/rich'
import { useStore } from '../../store'
import { keepsForever, userKeepDays } from '../../store/slices/conversation-limits'
import { trace } from '../lib/trace'
import { Select } from '../controls'
import { Row } from './CodexRows'

const log = trace('settings')

const keepWord = (t: T, days: number): string => (keepsForever(days) ? t('settings.keep.forever') : t('settings.keep.days', { count: days }))

const isOwnNumber = (days: number): boolean => days !== DEFAULT_KEEP_DAYS && !keepsForever(days)

function ProjectLine({ project }: { project: NonNullable<ConversationLimits['project']> }) {
  const t = useT()
  const open = (e: { preventDefault(): void }): void => {
    e.preventDefault()
    void window.api.openProjectLimitFile(project.projectId)
  }
  const name = (
    <a href="#" data-tip={t('settings.keep.openFile')} onClick={open}>
      {project.name}
    </a>
  )
  return <>{richT(t, 'settings.keep.project', { project: name }, { count: project.days })}</>
}

function lineOf(t: T, limits: ConversationLimits): ReactNode {
  if (limits.organization) return t('settings.keep.organization')
  if (limits.project) return <ProjectLine project={limits.project} />
  return limits.user === undefined ? t('settings.keep.yourself') : null
}

export function KeepConversationsRow({ active }: { active: boolean }) {
  const t = useT()
  const limits = useStore((s) => s.conversationLimits)
  const load = useStore((s) => s.loadConversationLimits)
  const keep = useStore((s) => s.keepConversations)
  const [own, setOwn] = useState<number>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (active) void load()
  }, [active, load])

  if (!limits) return <Row label={t('settings.keep.label')} teach={t('settings.keep.teach')} ctl={null} />
  const days = userKeepDays(limits)
  const mine = own ?? (isOwnNumber(days) ? days : undefined)
  const choices = [...(mine ? [mine] : []), DEFAULT_KEEP_DAYS, KEEP_FOREVER_DAYS]
  const pick = async (value: string): Promise<void> => {
    const next = Number(value)
    log('write', { scope: 'app', key: 'keepConversations', value: next })
    setOwn(mine)
    setFailed(!(await keep(next === DEFAULT_KEEP_DAYS ? null : next)))
  }
  const line = failed ? t('settings.keep.notSaved') : lineOf(t, limits)
  return (
    <Row
      label={t('settings.keep.label')}
      teach={t('settings.keep.teach')}
      under={
        line && (
          <span className={failed ? 'consq keep-line bad' : 'consq keep-line'} role={failed ? 'alert' : undefined}>
            {line}
          </span>
        )
      }
      ctl={
        limits.organization ? (
          <span className="prov-state">{keepWord(t, limits.organization)}</span>
        ) : (
          <Select
            className="cascade-pick"
            value={String(keepsForever(days) ? KEEP_FOREVER_DAYS : days)}
            ariaLabel={t('settings.keep.label')}
            options={choices.map((d) => ({ value: String(d), label: keepWord(t, d) }))}
            onChange={(v) => void pick(v)}
          />
        )
      }
    />
  )
}
