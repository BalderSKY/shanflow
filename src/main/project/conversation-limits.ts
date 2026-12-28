// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { join } from 'path'
import { DEFAULT_KEEP_DAYS, type ConversationLimits, type Project } from '@shared/protocol'
import type { ConversationLimitsService } from '../ports'
import { isLimit, limitIn } from '../transcript/conversation-limit'
import { editSettingsFile } from './local-settings'

type Listed = Pick<Project, 'id' | 'name' | 'path'>

export interface LimitSources {
  claudeDir: string
  projects: () => Listed[]
  organization: () => Promise<number | undefined>
}

async function projectLimit({ path }: Listed): Promise<{ file: string; days: number } | undefined> {
  for (const name of ['settings.local.json', 'settings.json']) {
    const file = join(path, '.claude', name)
    const days = await limitIn(file)
    if (days !== undefined) return { file, days }
  }
  return undefined
}

async function shortest(projects: Listed[], under: number): Promise<ConversationLimits['project']> {
  const limits = await Promise.all(projects.map(async (p) => ({ projectId: p.id, name: p.name, days: (await projectLimit(p))?.days ?? under })))
  return limits.filter((l) => l.days < under).sort((a, b) => a.days - b.days)[0]
}

export function conversationLimitsPort({ claudeDir, projects, organization }: LimitSources): ConversationLimitsService {
  const userFile = join(claudeDir, 'settings.json')
  return {
    read: async () => {
      const [user, org] = await Promise.all([limitIn(userFile), organization()])
      const project = await shortest(projects(), user ?? DEFAULT_KEEP_DAYS)
      return { ...(user ? { user } : {}), ...(org ? { organization: org } : {}), ...(project ? { project } : {}) }
    },
    save: (days) => {
      if (days !== null && !isLimit(days)) throw new Error(`${days} is not a number of days`)
      editSettingsFile(userFile, (settings) => {
        if (days === null) delete settings.cleanupPeriodDays
        else settings.cleanupPeriodDays = days
      })
    },
    fileOf: async (projectId) => {
      const project = projects().find((p) => p.id === projectId)
      return project && (await projectLimit(project))?.file
    }
  }
}
