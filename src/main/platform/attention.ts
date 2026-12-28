// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { AgentEvent } from '../../shared/protocol'
import type { MessageKey } from '../../shared/i18n'
import { mainT } from '../i18n/main-translator'

export interface AttentionHost {
  setBadge(count: number): void
  isWindowFocused(): boolean
  notify(body: string, onClick: () => void): void
  sessionTitle(sessionId: string): string | undefined
  openSession(sessionId: string): void
}

function moved(set: Set<string>, sessionId: string, belongs: boolean): boolean {
  if (belongs === set.has(sessionId)) return false
  if (belongs) set.add(sessionId)
  else set.delete(sessionId)
  return true
}

export class AttentionTracker {
  private readonly waiting = new Set<string>()
  private readonly noticed = new Set<string>()

  public constructor(private readonly host: AttentionHost) {}

  public observe(event: AgentEvent): void {
    if (event.type !== 'status') return
    const waits = event.status === 'awaiting-permission' || event.status === 'awaiting-input'
    if (moved(this.waiting, event.sessionId, waits)) this.host.setBadge(this.waiting.size)
    const notable = waits || event.status === 'stopped'
    if (!moved(this.noticed, event.sessionId, notable) || !notable || this.host.isWindowFocused()) return
    const { t } = mainT()
    const title = this.host.sessionTitle(event.sessionId) ?? t('main.notice.aSession')
    const need: MessageKey =
      event.status === 'awaiting-input'
        ? 'main.notice.waiting.question'
        : event.status === 'stopped'
          ? 'main.notice.waiting.stopped'
          : 'main.notice.waiting.permission'
    const body = event.ask ? t('main.notice.waiting.asks', { title, ask: event.ask }) : t(need, { title })
    const sessionId = event.sessionId
    this.host.notify(body, () => this.host.openSession(sessionId))
  }
}
