import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { RouterProvider } from 'react-router'
import router from './Routes'
import AvisoProvider from './components/AvisoProvider'


createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AvisoProvider>
      <RouterProvider router={router} />
    </AvisoProvider>
  </StrictMode>,
)
