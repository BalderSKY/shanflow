// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { app, BrowserWindow } from 'electron'

export function stayBehind(): void {
  if (process.platform !== 'darwin' || process.env.E2E_HEADLESS !== '1') return
  app.setActivationPolicy('accessory')
  BrowserWindow.prototype.show = BrowserWindow.prototype.showInactive
  BrowserWindow.prototype.focus = () => {}
}
