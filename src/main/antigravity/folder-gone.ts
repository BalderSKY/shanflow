// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { existsSync } from 'node:fs'
import { FOLDER_GONE } from '@shared/folder-gone'

export class FolderGoneError extends Error {
  public constructor(folder: string) {
    super(FOLDER_GONE + folder)
  }
}

export const folderGone = (folder: string): FolderGoneError | undefined => (existsSync(folder) ? undefined : new FolderGoneError(folder))
