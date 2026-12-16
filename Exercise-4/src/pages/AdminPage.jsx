import { useEffect, useState } from "react";
import api from "../api/axios";
import { getErrorMessage } from "../utils/getErrorMessage";

export default function AdminPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchAllRequests = async () => {
    try {
      setLoading(true);
      const res = await api.get("/requests");
      const list = res.data?.requests || res.data?.data || res.data || [];
      setRequests(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load all requests"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllRequests();
  }, []);

  const handleStatusUpdate = async (id, status) => {
    setError("");
    setSuccess("");

    let remarksText = "";
    if (status === "REJECTED") {
      const input = window.prompt("Enter reason/remarks for rejecting this loan:");
      if (input === null) return;
      remarksText = input.trim();
      if (!remarksText) {
        setError("Remarks are required when rejecting a request.");
        return;
      }
    }

    setUpdatingId(id);

    try {
      const payload =
        status === "REJECTED"
          ? { status, adminRemarks: remarksText, remarks: remarksText }
          : { status };

      await api.patch(`/requests/${id}/status`, payload);
      setSuccess(`Request marked as ${status}.`);
      await fetchAllRequests();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update status"));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>Admin Portal</h1>
          <p className="muted">Review and approve or reject loan requests.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card">
        {loading ? (
          <p className="muted">Loading loan requests...</p>
        ) : requests.length === 0 ? (
          <p className="muted">No loan requests found.</p>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Loan Type</th>
                  <th>Amount</th>
                  <th>Tenure</th>
                  <th>Purpose</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => (
                  <tr key={req._id}>
                    <td>
                      <div>{req.user?.name || "User"}</div>
                      <small className="muted">{req.user?.email || ""}</small>
                    </td>
                    <td>{req.loanType || "LOAN"}</td>
                    <td>₹{Number(req.amount || 0).toLocaleString("en-IN")}</td>
                    <td>{req.tenureMonths} mos</td>
                    <td>{req.purpose}</td>
                    <td>
                      <span
                        className={`status-badge status-${(
                          req.status || "PENDING"
                        ).toLowerCase()}`}
                      >
                        {req.status || "PENDING"}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          disabled={
                            updatingId === req._id || req.status === "APPROVED"
                          }
                          onClick={() =>
                            handleStatusUpdate(req._id, "APPROVED")
                          }
                          className="btn btn-success btn-sm"
                        >
                          Approve
                        </button>
                        <button
                          disabled={
                            updatingId === req._id || req.status === "REJECTED"
                          }
                          onClick={() =>
                            handleStatusUpdate(req._id, "REJECTED")
                          }
                          className="btn btn-danger btn-sm"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}