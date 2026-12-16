import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { RoleGuard } from './components/RoleGuard';
import { AuthProvider, getDefaultDashboardPath, useAuth } from './context/AuthContext';
import AdminDashboard from './pages/admin/AdminDashboard';
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import PatientAiPage from './pages/patient/PatientAiPage';
import PatientAssessmentPage from './pages/patient/PatientAssessmentPage';
import PatientDashboard from './pages/patient/PatientDashboard';
import DoctorRegisterPage from './pages/public/DoctorRegisterPage';
import ForDoctorsPage from './pages/public/ForDoctorsPage';
import LandingPage from './pages/public/LandingPage';
import NotFound from './pages/public/NotFound';
import SigninPage from './pages/public/SigninPage';
import SignupPage from './pages/public/SignupPage';

function RootRoute() {
  const { isAuthenticated, user } = useAuth();
  if (isAuthenticated && user) {
    return <Navigate to={getDefaultDashboardPath(user)} replace />;
  }
  return <LandingPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<RootRoute />} />
          <Route path="/landing" element={<LandingPage />} />
          <Route path="/for-doctors" element={<ForDoctorsPage />} />
          <Route path="/login" element={<SigninPage />} />
          <Route path="/signin" element={<SigninPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/doctor/register" element={<DoctorRegisterPage />} />

          {/* Patient Routes (USER role displayed as Patient) */}
          <Route
            path="/app/dashboard"
            element={
              <RoleGuard allowedRoles={['USER']}>
                <PatientDashboard />
              </RoleGuard>
            }
          />
          <Route
            path="/app/assessment"
            element={
              <RoleGuard allowedRoles={['USER']}>
                <PatientAssessmentPage />
              </RoleGuard>
            }
          />
          <Route
            path="/app/ai"
            element={
              <RoleGuard allowedRoles={['USER']}>
                <PatientAiPage />
              </RoleGuard>
            }
          />
          {/* Backward-compatible /home bookmark */}
          <Route
            path="/home"
            element={
              <RoleGuard allowedRoles={['USER']}>
                <Navigate to="/app/assessment" replace />
              </RoleGuard>
            }
          />

          {/* Doctor Routes */}
          <Route
            path="/doctor/dashboard"
            element={
              <RoleGuard allowedRoles={['DOCTOR']}>
                <DoctorDashboard />
              </RoleGuard>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <RoleGuard allowedRoles={['ADMIN']}>
                <AdminDashboard />
              </RoleGuard>
            }
          />
          <Route
            path="/admin/doctors"
            element={
              <RoleGuard allowedRoles={['ADMIN']}>
                <AdminDashboard />
              </RoleGuard>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
