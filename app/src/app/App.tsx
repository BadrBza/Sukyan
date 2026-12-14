import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { Layout } from './Layout'
import { GetStartedPage } from './pages/GetStartedPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { PortfolioPage } from './pages/PortfolioPage'
import { RegisterPage } from './pages/RegisterPage'
import { ScanPage } from './pages/ScanPage'
import { RequireAuth } from './RequireAuth'

// Les pages du site, toutes dans le meme cadre (navbar + footer). Le scan et le portfolio sont
// reserves aux comptes connectes ; /commencer (les etapes avant l'inscription), aux visiteurs.
// Une URL inconnue renvoie vers l'accueil.
export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route element={<RequireAuth />}>
            <Route path="/scan" element={<ScanPage />} />
            <Route path="/portfolio" element={<PortfolioPage />} />
          </Route>
          <Route path="/commencer" element={<GetStartedPage />} />
          <Route path="/connexion" element={<LoginPage />} />
          <Route path="/inscription" element={<RegisterPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
