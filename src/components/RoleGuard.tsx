import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { PageLoader } from '../components/ui/States';
import { getDefaultDashboardPath, useAuth, UserRole } from '../context/AuthContext';

interface RoleGuardProps {
  allowedRoles?: UserRole[];
  children: React.ReactElement;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({ allowedRoles, children }) => {
  const { isAuthenticated, isCheckingSession, user } = useAuth();
  const location = useLocation();

  if (isCheckingSession) {
    return (
      <div className="min-h-screen bg-[#F7F9F6]">
        <PageLoader message="Verifying your session..." />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDefaultDashboardPath(user)} replace />;
  }

  return children;
};
