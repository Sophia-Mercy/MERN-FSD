import { Navigate, Outlet } from "react-router";
import { useAuth } from "../context/AuthContext";
import Loading from "./Loading";

const ProtectedRoute = () => {
  const { user, loading } = useAuth();
  if (loading) return <Loading text="Checking session..." />;
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
};

export default ProtectedRoute;