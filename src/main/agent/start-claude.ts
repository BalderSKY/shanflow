// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { query, type Options, type Query } from '@anthropic-ai/claude-agent-sdk'
import { KEEP_FOREVER_DAYS } from '@shared/protocol'
import { usersLimit } from '../transcript/conversation-limit'
import { OwnSettings, type OnIgnored } from './own-settings'

const loadsProject = ({ settingSources }: Options): boolean => !settingSources || settingSources.some((s) => s !== 'user')

export async function startClaude({ prompt, options = {} }: Parameters<typeof query>[0], onIgnored?: OnIgnored): Promise<Query> {
  const { settings } = options
  if (typeof settings === 'string') throw new Error('startClaude takes settings as an object')
  const kept = { ...options, settings: { ...settings, cleanupPeriodDays: usersLimit() ?? KEEP_FOREVER_DAYS } }
  if (!loadsProject(options)) return query({ prompt, options: kept })
  const own = new OwnSettings(kept, onIgnored)
  const handle = query({ prompt, options: await own.spawnOptions() })
  own.attach(handle)
  return handle
}
