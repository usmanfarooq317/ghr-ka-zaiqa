import React from "react";
import { Navigate, Outlet } from "react-router-dom";

const ProtectedRoute = () => {
  const authUser = localStorage.getItem("authUser");
  // If not logged in, redirect to login
  if (!authUser) {
    return <Navigate to="/login" replace />;
  }
  // Otherwise, render the child routes
  return <Outlet />;
};

export default ProtectedRoute;