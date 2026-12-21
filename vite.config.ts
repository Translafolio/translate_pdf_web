import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig, loadEnv } from 'vite'

// The API (translate_pdf_api) listens on 127.0.0.1:8000 by default and sends
// no CORS headers, so the browser must reach it on the same origin. Production
// needs the same /v1 reverse proxy. Override the target with
// VITE_API_PROXY_TARGET, in the shell or in a gitignored `.env.local`.
const DEFAULT_API_PROXY_TARGET = 'http://127.0.0.1:8000'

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
      babel({ presets: [reactCompilerPreset()] })
    ],
    server: {
      proxy: {
        '/v1': { target: apiProxyTarget, changeOrigin: true },
      },
    },
  }
})
