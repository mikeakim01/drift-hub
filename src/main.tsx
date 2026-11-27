import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { useStore } from './state/store'
import { tourClock } from './scene/Tour'
import { cineClock } from './scene/Cinematic'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Presentation / automation hook, e.g. window.driftHub.store.getState().goView('top')
;(window as unknown as { driftHub: unknown }).driftHub = { store: useStore, tourClock, cineClock }
