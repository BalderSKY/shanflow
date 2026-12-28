// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { TurnEvents } from '../turn/turn-events'
import type { MessageHub } from './messaging-delivery'

export function wireSteers(events: TurnEvents, messages: MessageHub): void {
  events.on('steerSent', (id, steer) => messages.steerSent(id, steer))
  events.on('agentEvent', (e) => {
    if (e.type === 'steer.folded') messages.steerFolded(e.sessionId, e.clientMsgId)
  })
  events.on('steerRecovered', (id, steer) => {
    messages.parkRecoveredSteer(id, steer)
    messages.flushQueue(id)
  })
  events.on('steerTakenBack', (id, clientMsgId) => messages.requeueTakenBack(id, clientMsgId))
}
