import '@fontsource/anton/latin-400.css'
import '@fontsource-variable/space-grotesk/wght.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/tokens.css'
import './styles/portfolio.css'
import './styles/landscape.css'
import './styles/overlays.css'
import './styles/cinematic.css'
import './styles/liquid-glass.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
