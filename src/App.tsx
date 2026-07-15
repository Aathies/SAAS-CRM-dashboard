import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, Outlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster } from 'sonner';
import { useStore } from './store';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Customers } from './pages/Customers';
import { Orders } from './pages/Orders';
import { Settings } from './pages/Settings';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import { GoogleOAuthProvider } from '@react-oauth/google';

// ==========================================
// ROUTE GUARD WRAPPERS
// ==========================================
const ProtectedRoute: React.FC = () => {
  const isAuthenticated = useStore((state) => state.isAuthenticated);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-[#0B0E14] transition-colors duration-200">
      {/* Navigation Sidebar */}
      <Sidebar />
      
      {/* Main Content shell */}
      <div className="flex-grow flex flex-col min-w-0">
        <Topbar />
        <main className="flex-grow overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

const AuthRoute: React.FC = () => {
  const isAuthenticated = useStore((state) => state.isAuthenticated);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

// ==========================================
// PAGE TRANSITION ANIMATOR
// ==========================================
const PageWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="h-full w-full"
    >
      {children}
    </motion.div>
  );
};

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Auth Gateway */}
        <Route element={<AuthRoute />}>
          <Route
            path="/login"
            element={
              <PageWrapper>
                <Login />
              </PageWrapper>
            }
          />
        </Route>

        {/* Dashboard Pages */}
        <Route element={<ProtectedRoute />}>
          <Route
            path="/dashboard"
            element={
              <PageWrapper>
                <Dashboard />
              </PageWrapper>
            }
          />
          <Route
            path="/customers"
            element={
              <PageWrapper>
                <Customers />
              </PageWrapper>
            }
          />
          <Route
            path="/orders"
            element={
              <PageWrapper>
                <Orders />
              </PageWrapper>
            }
          />
          <Route
            path="/settings"
            element={
              <PageWrapper>
                <Settings />
              </PageWrapper>
            }
          />
        </Route>

        {/* Catch-all redirects */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AnimatePresence>
  );
};

// ==========================================
// ONE-TIME DATA MIGRATION — clear old sample data from localStorage
// Bump STORE_VERSION whenever a breaking schema change is made
// ==========================================
const STORE_VERSION = 'v2.0-clean';
if (localStorage.getItem('pulse-crm-store-version') !== STORE_VERSION) {
  localStorage.removeItem('pulse-crm-store');
  localStorage.setItem('pulse-crm-store-version', STORE_VERSION);
}

// ==========================================
// ROOT COMPONENT
// ==========================================
export const App: React.FC = () => {
  const settings = useStore((state) => state.settings);

  // Sync theme & accent configurations on startup
  useEffect(() => {
    const applyTheme = (theme: string) => {
      const html = window.document.documentElement;
      html.classList.remove('light', 'dark');
      document.body.classList.remove('light', 'dark');

      const resolved =
        theme === 'system'
          ? window.matchMedia('(prefers-color-scheme: dark)').matches
            ? 'dark'
            : 'light'
          : theme;

      html.classList.add(resolved);
      document.body.classList.add(resolved);
    };

    applyTheme(settings.theme);

    // Listen for OS-level theme changes when in system mode
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemChange = () => {
      if (settings.theme === 'system') applyTheme('system');
    };
    mq.addEventListener('change', handleSystemChange);

    // 2. Accent color variables
    const colorHslMap: Record<string, string> = {
      indigo: '243.4 75.4% 58.6%',
      violet: '262.1 95.5% 62.2%',
      blue: '217.2 91.2% 59.8%',
      emerald: '161.4 93.5% 30.4%',
      amber: '37.7 92.1% 50.2%',
    };
    const activeAccent = settings.accentColor || 'indigo';
    const hslVal = colorHslMap[activeAccent];
    if (hslVal) {
      document.documentElement.style.setProperty('--primary', hslVal);
    }

    return () => mq.removeEventListener('change', handleSystemChange);
  }, [settings.theme, settings.accentColor]);

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "333333333333-mockclientid.apps.googleusercontent.com";

  return (
    <ErrorBoundary>
      <GoogleOAuthProvider clientId={googleClientId}>
        <BrowserRouter>
          <AnimatedRoutes />
          <Toaster
            position="bottom-right"
            theme={settings.theme === 'system' ? 'light' : settings.theme}
            closeButton
            richColors
          />
        </BrowserRouter>
      </GoogleOAuthProvider>
    </ErrorBoundary>
  );
};

export default App;
