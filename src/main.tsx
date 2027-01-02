import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './app/zodConfig'
import AppearanceProvider from './styles/AppearanceProvider'
import App from './app/App'

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Missing #root element in index.html')

createRoot(rootElement).render(
  <StrictMode>
    <AppearanceProvider>
      <App />
    </AppearanceProvider>
  </StrictMode>,
)
