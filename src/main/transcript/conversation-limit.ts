// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { readFile } from 'fs/promises'
import { readFileSync } from 'fs'
import { join } from 'path'
import { claudeConfigDir } from './location'

export const isLimit = (days: unknown): days is number => Number.isInteger(days) && (days as number) >= 1

function limitOf(json: string): number | undefined {
  const { cleanupPeriodDays: days } = JSON.parse(json) as { cleanupPeriodDays?: unknown }
  return isLimit(days) ? days : undefined
}

export async function limitIn(file: string): Promise<number | undefined> {
  try {
    return limitOf(await readFile(file, 'utf8'))
  } catch {
    return undefined
  }
}

export function usersLimit(): number | undefined {
  try {
    return limitOf(readFileSync(join(claudeConfigDir(), 'settings.json'), 'utf8'))
  } catch {
    return undefined
  }
}
