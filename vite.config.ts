import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig, loadEnv, type Plugin } from 'vite'

// The API (translate_pdf_api) listens on 127.0.0.1:8000 by default and sends
// no CORS headers, so the browser must reach it on the same origin. Production
// needs the same /v1 reverse proxy. Override the target with
// VITE_API_PROXY_TARGET, in the shell or in a gitignored `.env.local`.
const DEFAULT_API_PROXY_TARGET = 'http://127.0.0.1:8000'

/**
 * What a built page may load and run: its own files only, so injected markup
 * can neither run a script nor send data elsewhere.
 * - Styles are inline as well: Radix adds a <style> to lock the scroll.
 * - `wasm-unsafe-eval` only allows WebAssembly, for pdf.js's image decoders.
 * - `blob:` and `data:` are pictures and fonts that the page makes itself.
 * A page can't forbid being framed from a meta tag, so the server that hosts it
 * must also send `Content-Security-Policy: frame-ancestors 'none'`.
 */
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self' data: blob:",
  "connect-src 'self' blob: data:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
].join('; ')

/** Adds the policy to the built page. The dev server needs inline scripts for hot reloading. */
const contentSecurityPolicy = (): Plugin => ({
  name: 'content-security-policy',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      attrs: { 'http-equiv': 'Content-Security-Policy', content: CONTENT_SECURITY_POLICY },
      injectTo: 'head-prepend',
    },
  ],
})

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_API_')
  const apiProxyTarget = env.VITE_API_PROXY_TARGET || DEFAULT_API_PROXY_TARGET

  return {
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] }),
      contentSecurityPolicy(),
    ],
    build: {
      rolldownOptions: {
        output: {
          // Cache the shared runtime and theme independently of application changes.
          codeSplitting: {
            groups: [
              { name: 'react', test: /node_modules\/(react|react-dom|scheduler)\//, priority: 20 },
              { name: 'chakra', test: /node_modules\/(@chakra-ui|@emotion)\//, priority: 10 },
            ],
          },
        },
      },
    },
    server: {
      proxy: {
        '/v1': { target: apiProxyTarget, changeOrigin: true },
      },
    },
  }
})
