import { Navigate, Route, Routes } from 'react-router-dom';

import { ProtectedRoute } from './components/ProtectedRoute';
import { ProtectedLayout } from './components/layout/ProtectedLayout';
import { useAuth } from './context/AuthContext';
import { AutomationPage } from './pages/AutomationPage';
import { DashboardPage } from './pages/DashboardPage';
import { ExplainabilityPage } from './pages/ExplainabilityPage';
import { LoginPage } from './pages/LoginPage';
import { PredictionsPage } from './pages/PredictionsPage';
import { RegisterPage } from './pages/RegisterPage';
import { UploadsPage } from './pages/UploadsPage';

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        element={
          <ProtectedRoute>
            <ProtectedLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/predictions" element={<PredictionsPage />} />
        <Route path="/uploads" element={<UploadsPage />} />
        <Route path="/automation" element={<AutomationPage />} />
        <Route path="/explainability" element={<ExplainabilityPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
