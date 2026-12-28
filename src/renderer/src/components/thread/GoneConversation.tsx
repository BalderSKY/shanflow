// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useEffect } from 'react'
import { useT } from '../../i18n'
import { useStore } from '../../store'
import { keepsForever, userKeepDays } from '../../store/slices/conversation-limits'
import { Button } from '../controls'
import { DcHead, DecisionCard } from './gates/DecisionCard'

export function GoneConversation({ claude }: { claude: boolean }) {
  const t = useT()
  const load = useStore((s) => s.loadConversationLimits)
  const openSettings = useStore((s) => s.openSettings)
  const offered = useStore(({ conversationLimits: l }) => claude && !!l && (!!l.project || !keepsForever(userKeepDays(l))))
  useEffect(() => void (claude && load()), [claude, load])
  return (
    <DecisionCard role="status">
      <DcHead kind="chat">{t('thread.gone.title')}</DcHead>
      <div className="dc-note">{claude ? `${t('thread.gone.why')} ${t('thread.gone.next')}` : t('thread.gone.next')}</div>
      {offered && (
        <div className="dc-acts">
          <Button tip={t('thread.gone.keepTip')} onClick={() => openSettings('claude')}>
            {t('thread.gone.keep')}
          </Button>
        </div>
      )}
    </DecisionCard>
  )
}
