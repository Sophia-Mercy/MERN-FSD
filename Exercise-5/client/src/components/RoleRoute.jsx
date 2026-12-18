import { Outlet } from "react-router";
import { useAuth } from "../context/AuthContext";
import NotAllowedPage from "../pages/NotAllowedPage";

const RoleRoute = ({ allowedRoles }) => {
  const { user } = useAuth();
  if (!user || !allowedRoles.includes(user.role)) {
    return <NotAllowedPage />;
  }
  return <Outlet />;
};

export default RoleRoute;