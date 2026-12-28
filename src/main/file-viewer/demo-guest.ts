// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { WebContents, WebPreferences } from 'electron'
import { DEMO_PARTITION, demoSession, isDemoSession, isDemoUrl } from './demo-protocol'

export function admitDemo(prefs: WebPreferences, params: Record<string, string>): boolean {
  prefs.nodeIntegration = false
  prefs.contextIsolation = true
  prefs.sandbox = true
  prefs.webSecurity = true
  delete prefs.preload
  if (params['partition'] !== DEMO_PARTITION || !isDemoUrl(params['src'] ?? '')) return false
  delete params['allowpopups']
  prefs.additionalArguments = ['--blink-settings=dnsPrefetchingEnabled=false']
  demoSession()
  return true
}

export const isDemoGuest = (guest: WebContents): boolean => isDemoSession(guest.session)

export function containDemo(guest: WebContents): void {
  guest.setWebRTCIPHandlingPolicy('disable_non_proxied_udp')
  guest.setWindowOpenHandler(() => ({ action: 'deny' }))
  guest.on('will-frame-navigate', (e) => {
    if (!isDemoUrl(e.url)) e.preventDefault()
  })
  guest.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown' || input.key !== 'Escape') return
    e.preventDefault()
    const host = guest.hostWebContents!
    host.focus()
    host.sendInputEvent({ type: 'keyDown', keyCode: 'Escape' })
  })
}
