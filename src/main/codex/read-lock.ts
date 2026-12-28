// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { JsonValue } from './server/protocol/serde_json/JsonValue'

export interface ReadLock {
  sandbox: { sandbox?: 'read-only' }
  config: Record<string, JsonValue>
}

const PROFILE = 'shanflow_read'

const SEALED: ReadLock = {
  sandbox: {},
  config: { default_permissions: PROFILE, [`permissions.${PROFILE}.filesystem`]: { ':root': 'read', '/dev/null/shanflow-read': 'deny' } }
}

export const readLock = (platform: NodeJS.Platform = process.platform): ReadLock => (platform === 'win32' ? { sandbox: { sandbox: 'read-only' }, config: {} } : SEALED)
