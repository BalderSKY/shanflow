// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { PromptImage } from './session-options'

export interface BoardImage {
  file: string
  name: string
  size: number
}

export type BoardAnswerImage = PromptImage & Pick<BoardImage, 'name'>

export interface BoardImageFile {
  file: string
  name: string
  path: string
}
