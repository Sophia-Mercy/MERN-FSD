import { useEffect, useState, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { getAllRequestsApi, getMyRequestsApi } from "../api/requestApi";
import StatusBadge from "../components/StatusBadge";
import Loading from "../components/Loading";
import Message from "../components/Message";
import { getApiErrorMessage } from "../utils/validators";

const USER_FILTERS = ["ALL", "DRAFT", "PENDING", "APPROVED", "REJECTED", "CANCELLED"];
const ADMIN_FILTERS = ["ALL", "PENDING", "APPROVED", "REJECTED", "CANCELLED"];

const RequestsPage = () => {
  const { user, handleUnauthorized } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("ALL");

  const flashMsg = location.state?.message || "";
  const isAdmin = user.role === "ADMIN";
  const filters = isAdmin ? ADMIN_FILTERS : USER_FILTERS;

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = isAdmin ? await getAllRequestsApi() : await getMyRequestsApi();
      setRequests(res.data.data || []);
    } catch (err) {
      if (err.response?.status === 401) {
        handleUnauthorized(err.response.data?.message);
        navigate("/login", { replace: true });
        return;
      }
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [isAdmin, handleUnauthorized, navigate]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const filtered =
    filter === "ALL" ? requests : requests.filter((r) => r.status === filter);

  return (
    <div style={{ maxWidth: "960px", margin: "32px auto", padding: "24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>{isAdmin ? "All Loan Requests" : "My Loan Requests"}</h2>
        <div style={{ display: "flex", gap: "10px" }}>
          <Link to="/dashboard"><button type="button">Dashboard</button></Link>
          {!isAdmin && (
            <Link to="/requests/new"><button type="button">New request</button></Link>
          )}
        </div>
      </div>

      <Message type="success" text={flashMsg} />
      <Message type="error" text={error} />

      <div style={{ margin: "16px 0" }}>
        <label htmlFor="status-filter">Filter by status: </label>
        <select
          id="status-filter"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          {filters.map((f) => (
            <option key={f} value={f}>
              {f === "ALL" ? "All" : f}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <Loading text="Loading requests..." />
      ) : filtered.length === 0 ? (
        <p>No requests yet.</p>
      ) : (
        <table border="1" cellPadding="8" cellSpacing="0" style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th>Loan Type</th>
              <th>Amount</th>
              <th>Tenure (mo)</th>
              <th>Status</th>
              {isAdmin && <th>Requester</th>}
              <th>Created Date</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((req) => (
              <tr
                key={req._id}
                onClick={() => navigate(`/requests/${req._id}`)}
                style={{ cursor: "pointer" }}
              >
                <td>{req.loanType}</td>
                <td>{req.amount.toLocaleString()}</td>
                <td>{req.tenureMonths}</td>
                <td><StatusBadge status={req.status} /></td>
                {isAdmin && (
                  <td>
                    {req.user?.name} ({req.user?.email})
                  </td>
                )}
                <td>{new Date(req.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default RequestsPage;