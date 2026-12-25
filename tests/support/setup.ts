import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(cleanup)

// jsdom's `Request` is Node's, which refuses a relative URL such as the API's `/v1/...`.
// Resolve it against the page, as a browser does.
const NativeRequest = globalThis.Request
globalThis.Request = class extends NativeRequest {
  constructor(input: RequestInfo | URL, init?: RequestInit) {
    super(typeof input === 'string' ? new URL(input, globalThis.location.href).href : input, init)
  }
}

// jsdom has no layout, so Radix and the app's own observers get ones that never report.
class IdleResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= IdleResizeObserver

// jsdom has no layout or pointer capture, which Radix's select and menus call.
// The script tests run in plain Node, where there is no `Element`.
if (typeof Element !== 'undefined') {
  Element.prototype.hasPointerCapture ??= () => false
  Element.prototype.setPointerCapture ??= () => undefined
  Element.prototype.releasePointerCapture ??= () => undefined
  Element.prototype.scrollIntoView ??= () => undefined
  // The router scrolls to the top after each navigation.
  window.scrollTo = () => undefined
}
