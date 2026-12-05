import { lazy, Suspense, useState } from 'react'
import { BrowserRouter, Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { HiOutlineBars3 } from 'react-icons/hi2'
import LoadUserData from './components/LoadUserData'
import Bell from './components/layout/Bell'
import Sidebar from './components/layout/Sidebar'
import { ToastProvider } from './context/ToastContext'
import { PageLoader } from './components/ui/Spinner'
import { useAppSelector } from './store'
import { initials } from './utils/format'

const Landing = lazy(() => import('./pages/Landing'))
const Login = lazy(() => import('./pages/Login'))
const Signup = lazy(() => import('./pages/Signup'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'))
const VerifyEmail = lazy(() => import('./pages/VerifyEmail'))
const ResetPassword = lazy(() => import('./pages/ResetPassword'))
const Onboarding = lazy(() => import('./pages/Onboarding'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Transactions = lazy(() => import('./pages/Transactions'))
const Analytics = lazy(() => import('./pages/Analytics'))
const Settings = lazy(() => import('./pages/Settings'))

/** Landing for guests. The app shell once someone is signed in. */
function AppShell() {
  const user = useAppSelector((s) => s.auth.user)
  const { pathname } = useLocation()
  if (!user) {
    if (pathname === '/') return <Landing />
    return <Navigate to="/" replace />
  }
  return <AppLayout />
}

/** New accounts finish the plan before the rest of the app. */
function NeedPlan() {
  const user = useAppSelector((s) => s.auth.user)
  const { pathname } = useLocation()
  if (user && user.onboarded === false && pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />
  }
  return <Outlet />
}

/** Shell: sidebar (drawer on mobile) + main content. */
function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const user = useAppSelector((s) => s.auth.user)

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <div className="flex h-[100dvh] max-w-[100vw] overflow-hidden">
      {menuOpen && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-[#14201c]/35 lg:hidden"
          onClick={closeMenu}
        />
      )}

      <div
        className={`fixed inset-y-0 left-0 z-50 w-[min(16rem,85vw)] transition-transform duration-200 lg:static lg:w-auto lg:translate-x-0 ${
          menuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <Sidebar onNavigate={closeMenu} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <div className="flex items-center gap-2 border-b border-[#d5e4da] bg-[#fbfdfb] px-3 py-2.5 sm:gap-3 sm:px-4 lg:px-7">
          <button
            type="button"
            aria-label="Open menu"
            className="rounded-lg p-1.5 text-[#14201c] hover:bg-[#e7efe9] lg:hidden"
            onClick={() => setMenuOpen(true)}
          >
            <HiOutlineBars3 size={22} />
          </button>
          <span className="truncate text-sm font-semibold text-[#14201c] lg:hidden">Fintrack</span>
          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            <Link
              to="/settings"
              aria-label="Profile"
              className="grid h-8 w-8 place-items-center rounded-full bg-[#0b7a6e] text-[11px] font-semibold text-white"
            >
              {user ? initials(user.name) : 'U'}
            </Link>
            <Bell />
          </div>
        </div>

        <main className="min-w-0 flex-1 overflow-x-hidden overflow-y-auto p-3 sm:p-5 lg:p-7">
          <LoadUserData />
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            <Route element={<AppShell />}>
              <Route element={<NeedPlan />}>
                <Route path="/onboarding" element={<Onboarding />} />
                <Route path="/" element={<Dashboard />} />
                <Route path="/transactions" element={<Transactions />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/settings" element={<Settings />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ToastProvider>
  )
}
