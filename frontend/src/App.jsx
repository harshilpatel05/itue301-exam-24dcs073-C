import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import MatrixLoader from './components/MatrixLoader';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';

const AgentPanel = lazy(() => import('./pages/AgentPanel'));
const ManageAgentsPage = lazy(() => import('./pages/ManageAgentsPage'));

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <div key={location.pathname} className="sp-page-transition">
      <Routes location={location}>
        <Route path="/" element={<LoginPage />} />
        <Route
          path="/book"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <BookParcelPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-parcels"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <MyParcelsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/agent"
          element={
            <ProtectedRoute allowedRoles={['agent', 'admin']}>
              <AgentPanel />
            </ProtectedRoute>
          }
        />
        <Route
          path="/manage-agents"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <ManageAgentsPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <NavBar />
          <Suspense fallback={<MatrixLoader label="Loading agent tools…" />}>
            <AnimatedRoutes />
          </Suspense>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
