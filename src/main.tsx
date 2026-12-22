import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './app/zodConfig'
import '@fontsource-variable/outfit'
import './styles/global.css'
import App from './app/App'

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Missing #root element in index.html')

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
