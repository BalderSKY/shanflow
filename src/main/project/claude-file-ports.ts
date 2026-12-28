// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Ports, ProjectStore } from '../ports'
import type { ConversationLimitsService } from '../ports'
import { claudeConfigDir } from '../transcript'
import { SettingsBashRules } from '../terminal/tools/bash-rules-adapter'
import { claudeRulesPort } from './claude-rules'
import { conversationLimitsPort, type LimitSources } from './conversation-limits'

type RuleSources = Parameters<typeof claudeRulesPort>[0]['sources']
type ClaudeFilePorts = Pick<Ports, 'bashRules' | 'claudeRules'> & { conversationLimits: ConversationLimitsService }

export function claudeFilePorts(store: Pick<ProjectStore, 'listProjects'>, sources: RuleSources, organization: LimitSources['organization'], ownLocalAllow: (projectPath: string) => Promise<string[]>): ClaudeFilePorts {
  const claudeDir = claudeConfigDir()
  return {
    bashRules: new SettingsBashRules(claudeDir, ownLocalAllow),
    claudeRules: claudeRulesPort({ sources, claudeDir }),
    conversationLimits: conversationLimitsPort({ claudeDir, projects: () => store.listProjects(), organization })
  }
}
