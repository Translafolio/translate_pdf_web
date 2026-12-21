import { useSyncExternalStore } from 'react'

/** Relative times ("5 minutes ago") are refreshed this often. */
const TICK_MS = 30_000

let now = Date.now()
const listeners = new Set<() => void>()
let timer = 0

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  if (listeners.size === 1) {
    now = Date.now()
    timer = window.setInterval(() => {
      now = Date.now()
      listeners.forEach((notify) => notify())
    }, TICK_MS)
  }
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) window.clearInterval(timer)
  }
}

const getSnapshot = () => now

/** The current time, shared by every component and updated every 30 seconds. */
export const useNow = () => useSyncExternalStore(subscribe, getSnapshot)
