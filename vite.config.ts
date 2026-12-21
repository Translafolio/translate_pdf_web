import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'

// The API (translate_pdf_api) listens on 127.0.0.1:8000 and sends no CORS
// headers, so the browser must reach it on the same origin. Production needs
// the same /v1 reverse proxy. Override the target with VITE_API_PROXY_TARGET.
const API_PROXY_TARGET = process.env.VITE_API_PROXY_TARGET ?? 'http://127.0.0.1:8000'

// https://vite.dev/config/
export default defineConfig({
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
      '/v1': { target: API_PROXY_TARGET, changeOrigin: true },
    },
  },
})
