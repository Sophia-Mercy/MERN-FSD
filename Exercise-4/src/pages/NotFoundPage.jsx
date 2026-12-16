import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <div className="container">
      <div className="hero-card">
        <h1>404 - Page Not Found</h1>
        <p className="subtitle">
          The page you are looking for does not exist.
        </p>
        <Link to="/" className="btn btn-primary">
          Go Back Home
        </Link>
      </div>
    </div>
  );
}