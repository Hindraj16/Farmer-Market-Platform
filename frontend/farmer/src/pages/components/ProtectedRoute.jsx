import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { isAuthenticated, getUserRole, getRole } from '../utils/auth';

const ProtectedRoute = ({ allowedRoles, children }) => {
  // 1. Check if user has an access token
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  // 2. Fetch role with a safe fallback string
  const currentRole = getUserRole() || getRole() || "";

  // 3. Perform case-insensitive role validation
  if (allowedRoles && allowedRoles.length > 0) {
    const isAllowed = allowedRoles.some(
      (role) => role.toLowerCase() === currentRole.toLowerCase()
    );

    if (!isAllowed) {
      console.warn(
        `[ProtectedRoute] Access Denied. User Role: "${currentRole}", Allowed:`,
        allowedRoles
      );
      return <Navigate to="/" replace />;
    }
  }

  // 4. Render children or nested Outlet routes
  return children ? children : <Outlet />;
};

export default ProtectedRoute;