// src/components/ProtectedRoute.jsx
import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/authContext";

/**
 * Props:
 *  - role: 'admin' | 'vendor' (optional). If provided, also checks role match.
 */
export default function ProtectedRoute({ children, role }) {
  const { token, role: userRole } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }
  if (role && role !== userRole) {
    return <Navigate to="/" replace />;
  }
  return children;
}
