// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { boardItemByNumber, boardItemState } from '@shared/board/board-read'
import type { BoardCoreRef } from './board-core'

export class BoardWaits {
  private readonly started = new Map<string, { projectId: string; itemNumber: number }>()

  public constructor(private readonly core: BoardCoreRef) {}

  public start(sessionId: string, projectId: string, itemNumber: number): void {
    if (this.isWaiting(projectId, itemNumber)) this.started.set(sessionId, { projectId, itemNumber })
  }

  public take(sessionId: string): number | undefined {
    const wait = this.started.get(sessionId)
    this.started.delete(sessionId)
    return wait && this.isWaiting(wait.projectId, wait.itemNumber) ? wait.itemNumber : undefined
  }

  public endTurn(sessionId: string): void {
    this.started.delete(sessionId)
  }

  private isWaiting(projectId: string, itemNumber: number): boolean {
    const board = this.core.current?.get(projectId)
    const item = board && boardItemByNumber(board, itemNumber)
    return !!item && boardItemState(board, item) === 'waiting'
  }
}
