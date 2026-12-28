// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { OptionOverrides, PromptImage, SessionMap } from '@shared/protocol'
import type { AgentRun, SteerControl } from '../../ports'
import type { SendExtras, SteerPush } from '../turn/turn-dispatch'

export interface QueueHold {
  holdsQueue(sessionId: string): boolean
  liftStop(sessionId: string): void
}

export interface TurnHost {
  isMidTurn(sessionId: string): boolean
  isStopped(sessionId: string): boolean
  queueHold: QueueHold
  hasOpenGate(sessionId: string): boolean
  liveRun(sessionId: string): AgentRun | undefined
  turnTargetHint(sessionId: string): string | undefined
  isSendTrusted(fromSessionId: string, targetId: string, allApplies: boolean): boolean
  isBypass(sessionId: string): boolean
  sessionMap?(projectId: string): SessionMap | undefined
}

export interface TurnStarter {
  runTurn(sessionId: string, prompt: string, perCall: OptionOverrides, images?: PromptImage[]): void
  sendPrompt(sessionId: string, prompt: string, overrides?: OptionOverrides, extras?: SendExtras): Promise<unknown>
  pushSteer(steering: SteerControl, steer: SteerPush): Promise<void>
  mirrorPrompt(sessionId: string, text: string, ids: string[]): void
}
