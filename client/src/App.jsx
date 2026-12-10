import { Route, Routes, useLocation } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { ProtectedRoute } from './components/ProtectedRoute'
import { ScrollToTop } from './components/ScrollToTop'
import { ErrorBoundary } from './components/ErrorBoundary'
import Home from './pages/Home'
import Search from './pages/Search'
import Auth from './pages/Auth'
import Pricing from './pages/Pricing'
import Checkout from './pages/Checkout'
import Account from './pages/Account'
import Saved from './pages/Saved'
import Features from './pages/Features'
import Sources from './pages/Sources'
import Help from './pages/Help'
import Privacy from './pages/Privacy'
import Terms from './pages/Terms'
import NotFound from './pages/NotFound'

const App = () => {
  const { pathname } = useLocation()
  const isAuthRoute = pathname === '/auth'

  return (
    <div className={`flex flex-col bg-surface ${isAuthRoute ? 'h-screen overflow-hidden' : 'min-h-screen'}`}>
      <ScrollToTop />
      <Navbar />
      <ErrorBoundary>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/features" element={<Features />} />
          <Route path="/sources" element={<Sources />} />
          <Route path="/help" element={<Help />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <Account />
              </ProtectedRoute>
            }
          />
          <Route
            path="/saved"
            element={
              <ProtectedRoute>
                <Saved />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </ErrorBoundary>
      {isAuthRoute ? null : <Footer />}
    </div>
  )
}

export default App
