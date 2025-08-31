
import React from "react";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, role }) {
  const token = localStorage.getItem("token");
  const myRole = localStorage.getItem("role");
  if (!token) return <Navigate to="/login" replace />;
  if (role && myRole !== role) return <Navigate to="/unauthorized" replace />;
  return children;
}
