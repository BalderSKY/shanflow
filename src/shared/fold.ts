// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
export const baseLetters = (s: string): string =>
  s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')

export const fold = (s: string): string => baseLetters(s).toLowerCase()

export function hasWords(text: string, query: string): boolean {
  const folded = fold(text)
  return fold(query).split(/\s+/).every((word) => folded.includes(word))
}
