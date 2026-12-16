import { useEffect, useState } from "react";
import { Link } from "react-router";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../utils/getErrorMessage";

export default function DashboardPage() {
  const { user, refreshUser } = useAuth();

  const [requests, setRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [reloadingProfile, setReloadingProfile] = useState(false);

  const [formData, setFormData] = useState({
    loanType: "Personal Loan",
    amount: "",
    tenureMonths: "",
    purpose: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchMyRequests = async () => {
    try {
      setLoadingRequests(true);
      const res = await api.get("/requests/my");
      const list = res.data?.requests || res.data?.data || res.data || [];
      setRequests(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load loan requests"));
    } finally {
      setLoadingRequests(false);
    }
  };

  useEffect(() => {
    fetchMyRequests();
  }, []);

  const handleReloadProfile = async () => {
    setError("");
    setSuccess("");
    setReloadingProfile(true);
    try {
      await refreshUser();
      setSuccess("Profile reloaded successfully.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to reload profile"));
    } finally {
      setReloadingProfile(false);
    }
  };

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      await api.post("/requests", {
        loanType: formData.loanType,
        amount: Number(formData.amount),
        tenureMonths: Number(formData.tenureMonths),
        purpose: formData.purpose,
      });

      setSuccess("Loan request submitted successfully.");
      setFormData({
        loanType: "Personal Loan",
        amount: "",
        tenureMonths: "",
        purpose: "",
      });
      await fetchMyRequests();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to submit loan request"));
    } finally {
      setSubmitting(false);
    }
  };

  const dashboardHeading =
    user?.role === "ADMIN" ? "Admin Dashboard" : "Customer Dashboard";

  return (
    <div className="container">
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem" }}>
        <div>
          <h1>{dashboardHeading}</h1>
          <p className="muted">
            <strong>Name:</strong> {user?.name} &nbsp;|&nbsp;{" "}
            <strong>Email:</strong> {user?.email} &nbsp;|&nbsp;{" "}
            <strong>Age:</strong> {user?.age} &nbsp;|&nbsp;{" "}
            <strong>Role:</strong> {user?.role}
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.5rem" }}>
          {user?.role === "ADMIN" && (
            <Link to="/admin" className="btn btn-primary btn-sm">
              Open Admin Portal
            </Link>
          )}
          <button
            type="button"
            onClick={handleReloadProfile}
            disabled={reloadingProfile}
            className="btn btn-outline btn-sm"
          >
            {reloadingProfile ? "Reloading..." : "Reload profile"}
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="grid-two">
        <div className="card">
          <h2>New Loan Request</h2>
          <form onSubmit={handleSubmit} className="form">
            <div className="form-group">
              <label htmlFor="loanType">Loan Type</label>
              <select
                id="loanType"
                name="loanType"
                value={formData.loanType}
                onChange={handleChange}
              >
                <option value="Personal Loan">Personal Loan</option>
                <option value="Home Loan">Home Loan</option>
                <option value="Education Loan">Education Loan</option>
                <option value="Business Loan">Business Loan</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="amount">Loan Amount (₹)</label>
              <input
                id="amount"
                name="amount"
                type="number"
                min="1000"
                required
                value={formData.amount}
                onChange={handleChange}
                placeholder="e.g. 50000"
              />
            </div>

            <div className="form-group">
              <label htmlFor="tenureMonths">Tenure (Months)</label>
              <input
                id="tenureMonths"
                name="tenureMonths"
                type="number"
                min="1"
                max="360"
                required
                value={formData.tenureMonths}
                onChange={handleChange}
                placeholder="e.g. 24"
              />
            </div>

            <div className="form-group">
              <label htmlFor="purpose">Purpose</label>
              <textarea
                id="purpose"
                name="purpose"
                rows="3"
                required
                value={formData.purpose}
                onChange={handleChange}
                placeholder="Briefly describe the purpose of this loan"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary btn-block"
            >
              {submitting ? "Submitting..." : "Submit Loan Request"}
            </button>
          </form>
        </div>

        <div className="card">
          <h2>My Loan Requests</h2>
          {loadingRequests ? (
            <p className="muted">Loading your requests...</p>
          ) : requests.length === 0 ? (
            <p className="muted">No loan requests submitted yet.</p>
          ) : (
            <div className="request-list">
              {requests.map((req) => (
                <div key={req._id} className="request-item">
                  <div className="request-top">
                    <strong>{req.loanType || "Loan Request"}</strong>
                    <span
                      className={`status-badge status-${(
                        req.status || "PENDING"
                      ).toLowerCase()}`}
                    >
                      {req.status || "PENDING"}
                    </span>
                  </div>
                  <p className="request-amount">
                    ₹{Number(req.amount || 0).toLocaleString("en-IN")} •{" "}
                    {req.tenureMonths} months
                  </p>
                  <p className="muted">{req.purpose}</p>
                  {(req.adminRemarks || req.remarks) && (
                    <p className="remarks">
                      <strong>Admin Remarks:</strong>{" "}
                      {req.adminRemarks || req.remarks}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}