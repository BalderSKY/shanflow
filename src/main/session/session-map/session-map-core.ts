// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { SessionMap } from '@shared/protocol'
import type { SessionMapService } from '../../session-map/session-map-service'

export type {
  SessionMapAgentChange,
  SessionMapAgentCommand,
  SessionMapAgentRefusal,
  SessionMapAgentResult
} from '../../session-map/agent-changes'

export interface SessionMapCore extends Pick<SessionMapService, 'isOn' | 'counts' | 'applyForAgent'> {
  get(projectId: string): SessionMap
}

export class SessionMapCoreRef {
  public current: SessionMapCore | undefined
}
