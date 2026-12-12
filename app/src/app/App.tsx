import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { LandingPage } from './pages/LandingPage'
import { ScanPage } from './pages/ScanPage'

// Les pages du site. Une URL inconnue renvoie vers l'accueil.
export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/scan" element={<ScanPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
