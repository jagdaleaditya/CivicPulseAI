import { BrowserRouter, Routes, Route } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import CreateComplaint from "./pages/CreateComplaint";
import MyComplaints from "./pages/MyComplaints";
import ComplaintDetails from "./pages/ComplaintDetails";
import EditComplaint from "./pages/EditComplaint";
import NotFound from "./pages/NotFound";

import ProtectedRoute from "./components/ProtectedRoute";

import AdminLogin from "./admin/pages/AdminLogin";
import AdminDashboard from "./admin/pages/AdminDashboard";
import AdminComplaints from "./admin/pages/AdminComplaints";
import AdminProtectedRoute from "./admin/components/AdminProtectedRoute";
import ComingSoon from "./admin/pages/ComingSoon";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public User Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected User Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/create-complaint" element={<CreateComplaint />} />
          <Route path="/my-complaints" element={<MyComplaints />} />
          <Route path="/complaint/:id" element={<ComplaintDetails />} />
          <Route path="/edit-complaint/:id" element={<EditComplaint />} />
        </Route>

        {/* Public Admin Route */}
        <Route path="/admin/login" element={<AdminLogin />} />

        <Route path="/admin/users" element={<ComingSoon />} />

        <Route path="/admin/reports" element={<ComingSoon />} />

        <Route path="/admin/settings" element={<ComingSoon />} />

        {/* Protected Admin Routes */}
        <Route element={<AdminProtectedRoute />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/complaints" element={<AdminComplaints />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;