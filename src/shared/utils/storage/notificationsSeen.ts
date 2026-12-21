/**
 * When the user last opened the notifications, per account, so the bell's dot
 * shows only runs that finished since (PLAN.md §4.2). Losing it is harmless.
 */
const keyFor = (userId: string) => `translafolio.notifications.seenAt.${userId}`

export const notificationsSeen = {
  get(userId: string): number {
    try {
      const value = Number(localStorage.getItem(keyFor(userId)))
      return Number.isFinite(value) ? value : 0
    } catch {
      return 0
    }
  },

  set(userId: string, time: number): void {
    try {
      localStorage.setItem(keyFor(userId), String(time))
    } catch {
      // Storage can be unavailable. The dot then shows again next time.
    }
  },
}
