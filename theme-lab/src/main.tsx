import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@hidemikimura/jimble-ui-react/styles.css'
import '@hidemikimura/jimble-ui-react/density.css'
import './theme.css'
import './lab.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
