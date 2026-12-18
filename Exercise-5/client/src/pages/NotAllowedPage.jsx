import { Link } from "react-router";

const NotAllowedPage = () => (
  <div style={{ padding: "24px" }}>
    <h2>Not Allowed</h2>
    <p>You do not have permission to view this page.</p>
    <Link to="/requests">Back to Requests</Link>
  </div>
);

export default NotAllowedPage;