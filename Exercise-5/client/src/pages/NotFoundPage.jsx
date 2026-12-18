import { Link } from "react-router";

const NotFoundPage = () => (
  <div style={{ padding: "24px" }}>
    <h2>404 - Page Not Found</h2>
    <Link to="/">Go Home</Link>
  </div>
);

export default NotFoundPage;