import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { Layout } from './Layout'
import { LandingPage } from './pages/LandingPage'
import { ScanPage } from './pages/ScanPage'

// Les pages du site, toutes dans le meme cadre (navbar + footer). Une URL inconnue renvoie
// vers l'accueil.
export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/scan" element={<ScanPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
