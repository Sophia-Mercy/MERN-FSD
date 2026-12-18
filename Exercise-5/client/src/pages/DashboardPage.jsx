import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

const DashboardPage = () => {
  const { user, logout, fetchMe } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div style={{ maxWidth: "700px", margin: "32px auto", padding: "24px" }}>
      <h1>
        {user.role === "ADMIN" ? "Admin Dashboard" : "Customer Dashboard"}
      </h1>
      <div style={{ lineHeight: "1.9", margin: "16px 0" }}>
        <div><strong>Name:</strong> {user.name}</div>
        <div><strong>Email:</strong> {user.email}</div>
        <div><strong>Age:</strong> {user.age}</div>
        <div><strong>Role:</strong> {user.role}</div>
      </div>
      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
        <Link to="/requests"><button type="button">Requests</button></Link>
        <button type="button" onClick={fetchMe}>Reload profile</button>
        <button type="button" onClick={handleLogout}>Logout</button>
      </div>
    </div>
  );
};

export default DashboardPage;