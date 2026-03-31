import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { toast } from "sonner";

export default function AdminRoute() {
  const { user, loading } = useAuth();
  
  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  
  if (!user || user.role !== "admin") {
      toast.error("Admin access required");
      return <Navigate to="/dashboard" />;
  }
  
  return <Outlet />;
}
