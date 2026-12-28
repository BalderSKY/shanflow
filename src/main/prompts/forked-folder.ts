// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import forkedYaml from './forked-folder.yaml'
import { definePromptFile } from './loader'

const P = definePromptFile(forkedYaml, 'forked-folder')

type FolderFacts = { folder: string; branch: string; from: string }

export const forkedFolderNote = (at: FolderFacts): string => P.render('note', at)
export const movedFolderNote = (at: FolderFacts): string => P.render('moved', at)
