import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { enterDemo, exitDemo, isDemo, isDemoPath } from '@/lib/demo/mode';
import ProtectedRoute from '@/components/ProtectedRoute';
import Landing from '@/pages/Landing';
import Merchants from '@/pages/Merchants';
import DashboardLayout from '@/pages/dashboard/Layout';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import ForgotPassword from '@/pages/auth/ForgotPassword';
import ResetPassword from '@/pages/auth/ResetPassword';
import Confirmed from '@/pages/auth/Confirmed';
import Privacy from '@/pages/legal/Privacy';
import Terms from '@/pages/legal/Terms';
import DeleteAccount from '@/pages/legal/DeleteAccount';
import NotFound from '@/pages/NotFound';
import Dashboard from '@/pages/dashboard/Dashboard';
import Stamp from '@/pages/dashboard/Stamp';
import Customers from '@/pages/dashboard/Customers';
import CardPage from '@/pages/dashboard/Card';
import Analytics from '@/pages/dashboard/Analytics';
import Notifications from '@/pages/dashboard/Notifications';
import Settings from '@/pages/dashboard/Settings';
import Onboarding from '@/pages/dashboard/Onboarding';
import Specials from '@/pages/dashboard/Specials';
import GiftCards from '@/pages/dashboard/GiftCards';
import Gift from '@/pages/Gift';
import Join from '@/pages/Join';
import Admin from '@/pages/Admin';

// /demo switches the demo shop on and drops the visitor on the dashboard
// /demo?page=stamp opens one screen directly, without the walk-through
const DEMO_PAGES: Record<string, string> = {
  stamp: '/stamp', customers: '/customers', card: '/card', 'gift-cards': '/gift-cards/issue',
  specials: '/specials', analytics: '/analytics', notifications: '/notifications',
};

function DemoEntry() {
  const page = DEMO_PAGES[new URLSearchParams(useLocation().search).get('page') ?? ''];
  enterDemo(!page);
  return <Navigate to={page ?? '/dashboard'} replace />;
}

// Leaving the dashboard pages ends the demo, so sign-in and sign-up are real
function DemoGuard() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (isDemo() && !isDemoPath(pathname)) exitDemo();
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <div className="w-full min-w-0 flex-1">
      <BrowserRouter>
      <DemoGuard />
      <Routes>
        <Route path="/demo" element={<DemoEntry />} />
        <Route path="/tour" element={<DemoEntry />} />
        <Route path="/" element={<Landing />} />
        <Route path="/merchants" element={<Merchants />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/confirmed" element={<Confirmed />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/delete-account" element={<DeleteAccount />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/gift/:code" element={<Gift />} />
        <Route path="/g/:code" element={<Gift />} />
        <Route path="/join/:code" element={<Join />} />
        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/stamp" element={<Stamp />} />
          <Route path="/specials" element={<Specials />} />
          <Route path="/gift-cards" element={<GiftCards />} />
          <Route path="/gift-cards/:section" element={<GiftCards />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/card" element={<CardPage />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/onboarding" element={<Onboarding />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
    </div>
  );
}
