/**
 * Layout choices that are only a convenience: losing them is harmless.
 */
const CONTEXT_PANEL_KEY = 'translafolio.shell.contextPanelOpen'

export const shellPreferences = {
  isContextPanelOpen(): boolean {
    try {
      return localStorage.getItem(CONTEXT_PANEL_KEY) !== 'false'
    } catch {
      return true
    }
  },

  setContextPanelOpen(open: boolean): void {
    try {
      localStorage.setItem(CONTEXT_PANEL_KEY, String(open))
    } catch {
      // Storage can be unavailable (private mode, quota). The default is fine.
    }
  },
}
