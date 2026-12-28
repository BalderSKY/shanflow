// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { join } from 'node:path'
import type { Ports } from '../ports'
import { DraftFileStore } from './draft-store'
import { QueueFileStore } from './queue-store'

export const unsentStores = (userData: string): Pick<Ports, 'queues' | 'drafts'> => ({
  queues: new QueueFileStore(join(userData, 'queued-messages')),
  drafts: new DraftFileStore(join(userData, 'unsent-drafts'))
})
