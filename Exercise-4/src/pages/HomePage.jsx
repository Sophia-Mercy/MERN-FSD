import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function HomePage() {
  const { isAuthenticated, isAdmin, user } = useAuth();

  return (
    <div className="container">
      <div className="hero-card">
        <h1>Bank Loan Request Portal</h1>
        <p className="subtitle">
          Submit loan requests, track approval status, and manage user
          applications with role-based access control.
        </p>

        {!isAuthenticated ? (
          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary">
              Create an Account
            </Link>
            <Link to="/login" className="btn btn-outline">
              Sign In
            </Link>
          </div>
        ) : (
          <div className="hero-actions">
            <p className="welcome-text">
              Signed in as <strong>{user?.name}</strong> ({user?.role})
            </p>
            <Link
              to={isAdmin ? "/admin" : "/dashboard"}
              className="btn btn-primary"
            >
              Go to {isAdmin ? "Admin Panel" : "Dashboard"}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}