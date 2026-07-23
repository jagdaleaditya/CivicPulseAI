import { Routes, Route, Navigate } from "react-router-dom";

import AdminLogin from "../pages/AdminLogin";
import AdminDashboard from "../pages/AdminDashboard";
import AdminComplaints from "../pages/AdminComplaints";

import AdminProtectedRoute from "../components/AdminProtectedRoute";

function AppRoutes() {
  return (
    <Routes>

      {/* Public Route */}
      <Route path="/login" element={<AdminLogin />} />

      {/* Protected Routes */}
      <Route element={<AdminProtectedRoute />}>
        <Route path="/dashboard" element={<AdminDashboard />} />
        <Route path="/complaints" element={<AdminComplaints />} />
      </Route>

      {/* Default Route */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* 404 */}
      <Route path="*" element={<h2>404 - Page Not Found</h2>} />

    </Routes>
  );
}

export default AppRoutes;