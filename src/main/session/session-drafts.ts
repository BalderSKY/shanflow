// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { NEW_DRAFT, type DraftSave, type SavedDraft } from '@shared/protocol'
import type { Ports } from '../ports'

export type SessionDraftsPorts = Pick<Ports, 'drafts' | 'sessionStore' | 'staging'>

export class SessionDrafts {
  public constructor(private readonly ports: SessionDraftsPorts) {}

  public async load(): Promise<Record<string, SavedDraft>> {
    const drafts = ((await this.ports.drafts?.load()) ?? []).filter(({ key }) => this.hasBox(key))
    for (const { key, files } of drafts) this.ports.staging.readopt(key, files)
    return Object.fromEntries(drafts.map(({ key, body, parts }) => [key, { body, parts }]))
  }

  public async save(key: string, draft: DraftSave | null): Promise<void> {
    if (!draft) this.ports.drafts?.forget(key)
    else if (this.hasBox(key)) await this.ports.drafts?.save(key, draft)
  }

  private hasBox(key: string): boolean {
    return key === NEW_DRAFT || !!this.ports.sessionStore.getSession(key)
  }
}
