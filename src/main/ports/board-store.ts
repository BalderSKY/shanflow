// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Board, BoardAnswerImage, BoardHistoryLine, BoardImage, PromptImage } from '@shared/protocol'

export interface BoardStore {
  load(projectId: string): Board
  save(projectId: string, board: Board): void
  appendHistory(projectId: string, lines: readonly BoardHistoryLine[]): void
  readHistory(projectId: string, itemId: string, limit?: number): BoardHistoryLine[]
  saveImages(projectId: string, itemId: string, images: readonly BoardAnswerImage[]): BoardImage[]
  imagePath(projectId: string, itemId: string, file: string): string
  readImage(path: string): PromptImage | undefined
  deleteImages(projectId: string, itemId: string, images?: readonly BoardImage[]): void
}
