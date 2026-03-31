import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import AdminRoute from "./AdminRoute";
import { DashboardLayout } from "../components/layout/DashboardLayout";

// Pages
import LandingPage from "../pages/LandingPage";
import LoginPage from "../pages/auth/LoginPage";
import SignupPage from "../pages/auth/SignupPage";
import UserDashboard from "../pages/dashboard/UserDashboard";
import ImageGeneratorPage from "../pages/dashboard/ImageGeneratorPage";
import SubscriptionPage from "../pages/dashboard/SubscriptionPage";

// Admin
import AdminDashboard from "../pages/admin/AdminDashboard";

import ProfilePage from "../pages/dashboard/ProfilePage";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
             <Route path="/dashboard" element={<UserDashboard />} />
             <Route path="/dashboard/generate" element={<ImageGeneratorPage />} />
             <Route path="/dashboard/subscription" element={<SubscriptionPage />} />
             <Route path="/dashboard/profile" element={<ProfilePage />} />
          </Route>
        </Route>

        <Route element={<AdminRoute />}>
          <Route element={<DashboardLayout />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<div className="p-8">Admin Users Table</div>} />
              <Route path="/admin/plans" element={<div className="p-8">Admin Plans Configuration</div>} />
          </Route>
        </Route>
        
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}
