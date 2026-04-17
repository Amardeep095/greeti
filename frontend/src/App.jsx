import React, { useEffect, Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import Navbar from './components/common/Navbar';
import PageLoader from './components/common/PageLoader';

// Lazy-loaded pages for code splitting
const Landing   = lazy(() => import('./pages/Landing'));
const Templates = lazy(() => import('./pages/Templates'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Editor    = lazy(() => import('./pages/Editor'));
const InvitePage = lazy(() => import('./pages/InvitePage'));
const AdminPanel = lazy(() => import('./pages/AdminPanel'));
const NotFound  = lazy(() => import('./pages/NotFound'));

// Route guards
const PrivateRoute = ({ children }) => {
  const { user, token } = useAuthStore();
  return user && token ? children : <Navigate to="/" replace />;
};

const AdminRoute = ({ children }) => {
  const { user, token } = useAuthStore();
  return user && token && user.role === 'admin' ? children : <Navigate to="/dashboard" replace />;
};

// Pages with Navbar
const WithNav = ({ children }) => (
  <>
    <Navbar />
    {children}
  </>
);

export default function App() {
  const { token, fetchMe } = useAuthStore();

  // Rehydrate user on app load if token exists
  useEffect(() => {
    if (token) fetchMe();
  }, [token, fetchMe]);

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public */}
        <Route path="/" element={<WithNav><Landing /></WithNav>} />
        <Route path="/templates" element={<WithNav><Templates /></WithNav>} />

        {/* Public invitation view (no navbar - full immersive) */}
        <Route path="/invite/:shareableId" element={<InvitePage />} />

        {/* Private */}
        <Route path="/dashboard" element={
          <PrivateRoute><WithNav><Dashboard /></WithNav></PrivateRoute>
        } />
        <Route path="/editor/:invitationId" element={
          <PrivateRoute><Editor /></PrivateRoute>
        } />
        <Route path="/editor/new/:templateId" element={
          <PrivateRoute><Editor /></PrivateRoute>
        } />

        {/* Admin */}
        <Route path="/admin" element={
          <AdminRoute><AdminPanel /></AdminRoute>
        } />

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
