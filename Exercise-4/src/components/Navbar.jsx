import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          Loan Portal
        </Link>

        <nav className="nav-links">
          {!user ? (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </>
          ) : (
            <>
              <span className="user-badge">
                {user.name} ({user.role})
              </span>
              <Link to="/dashboard">Dashboard</Link>
              {user.role === "ADMIN" && <Link to="/admin">Admin Panel</Link>}
              <button onClick={handleLogout} className="btn btn-outline btn-sm">
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}