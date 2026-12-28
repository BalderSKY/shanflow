// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { agySettings } from './settings'

export interface AgyOwnKey {
  setUp: boolean
  required: boolean
}

export function agyOwnKey(env: NodeJS.ProcessEnv, dataDir: string): AgyOwnKey {
  const settings = agySettings(dataDir)
  const required = settings.modelProvider === 'gemini'
  return { required, setUp: required || !!settings.gcp?.project || !!env.GEMINI_API_KEY || !!env.GOOGLE_CLOUD_PROJECT }
}
