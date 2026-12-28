// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { session } from 'electron'

export const namesAnotherComputer = (url: string): boolean => /^file:\/\/(?:[^/]|\/\/)/i.test(url)

export function keepFileRequestsHere(): void {
  session.defaultSession.webRequest.onBeforeRequest({ urls: ['file://*/*'] }, (details, answer) => answer({ cancel: namesAnotherComputer(details.url) }))
}
