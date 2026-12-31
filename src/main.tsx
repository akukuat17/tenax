import '@fontsource-variable/plus-jakarta-sans'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { LANGUAGE } from './lib/i18n'
import { handleBackButton, isNative } from './lib/native'
import { migrate } from './storage/migrations'
import { checkStorage } from './storage/check'

document.documentElement.lang = LANGUAGE
migrate()
checkStorage()
if (isNative) handleBackButton()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
