// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { BoardCoreRef } from './board/board-core'
import { SessionMapCoreRef } from './session-map/session-map-core'

export type { BoardCore } from './board/board-core'
export type { SessionMapCore } from './session-map/session-map-core'

export class ProjectToolCores {
  public readonly board = new BoardCoreRef()
  public readonly sessionMap = new SessionMapCoreRef()

  public readonly boardOn = (projectId: string): boolean => this.board.current?.isOn(projectId) === true
  public readonly sessionMapOn = (projectId: string): boolean => this.sessionMap.current?.isOn(projectId) === true
}
