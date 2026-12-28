// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { AgentEngine, DraftSave, EngineScope } from '@shared/protocol'
import type { HandlerContext, HandlersFor } from '../handler-context'
import { asideHandlers, type AsideCommand } from './asides'

export function composerHandlers(
  ctx: HandlerContext
): HandlersFor<
  | 'listPalette'
  | 'engineSkills'
  | 'setEngineSkillEnabled'
  | 'listUserSkills'
  | 'appEngineSkills'
  | 'setAppEngineSkillEnabled'
  | 'listFiles'
  | 'listProjectPalette'
  | 'listProjectFiles'
  | 'loadDrafts'
  | 'saveDraft'
  | AsideCommand
> {
  return {
    listPalette: (sessionId: string) => ctx.manager.composerReads.listPalette(sessionId),
    engineSkills: (scope: EngineScope) => ctx.manager.composerReads.engineSkills(scope),
    setEngineSkillEnabled: (scope: EngineScope, path: string, enabled: boolean) =>
      ctx.manager.composerReads.setEngineSkillEnabled(scope, path, enabled),
    listUserSkills: () => ctx.manager.appSkills.claudeUserSkills(),
    appEngineSkills: (engine: AgentEngine) => ctx.manager.appSkills.engineSkills(engine),
    setAppEngineSkillEnabled: (engine: AgentEngine, path: string, enabled: boolean) =>
      ctx.manager.appSkills.setEngineSkillEnabled(engine, path, enabled),
    listFiles: (sessionId: string, query: string) => ctx.manager.composerReads.listFiles(sessionId, query),
    listProjectPalette: (projectId: string, engine?: AgentEngine) => ctx.manager.composerReads.listProjectPalette(projectId, engine),
    listProjectFiles: (projectId: string, query: string, dirs?: string[], root?: string) =>
      ctx.manager.composerReads.listProjectFiles(projectId, query, dirs, root),
    loadDrafts: () => ctx.manager.composerReads.drafts.load(),
    saveDraft: (key: string, draft: DraftSave | null) => ctx.manager.composerReads.drafts.save(key, draft),
    ...asideHandlers(ctx)
  }
}
