import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/bebas-neue/400.css'
import '@fontsource/dm-sans/400.css'
import '@fontsource/dm-sans/500.css'
import '@fontsource/dm-sans/600.css'
import '@fontsource/dm-sans/700.css'
import '@fontsource/space-mono/400.css'
import '@fontsource/space-mono/700.css'
import './index.css'
import App from './App'
import { useGameState } from './hooks/useGameState'

const inPortuguese = /^\/pt-br(?:\/|$)/.test(window.location.pathname)
const locale = inPortuguese ? 'pt-BR' : 'en'
useGameState.setState({ locale })
document.documentElement.lang = locale

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App basename={inPortuguese ? '/pt-br' : undefined} />
  </StrictMode>,
)
