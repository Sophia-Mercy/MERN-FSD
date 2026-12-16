import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../utils/getErrorMessage";

export default function DashboardPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    loanType: "PERSONAL",
    amount: "",
    tenureMonths: "",
    purpose: "",
  });

  const fetchMyRequests = async () => {
    try {
      setLoading(true);
      const res = await api.get("/requests/my");
      const list = res.data?.requests || res.data?.data || res.data || [];
      setRequests(Array.isArray(list) ? list : []);
    } catch (err) {
      // Fallback if backend uses GET /requests for user's own requests
      try {
        const res = await api.get("/requests");
        const list = res.data?.requests || res.data?.data || res.data || [];
        setRequests(Array.isArray(list) ? list : []);
      } catch (fallbackErr) {
        setError(getErrorMessage(fallbackErr, "Failed to load loan requests"));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyRequests();
  }, []);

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
        loanType: "PERSONAL",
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

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>Applicant Dashboard</h1>
          <p className="muted">
            Welcome, {user?.name} ({user?.email})
          </p>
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
                <option value="PERSONAL">Personal Loan</option>
                <option value="HOME">Home Loan</option>
                <option value="EDUCATION">Education Loan</option>
                <option value="BUSINESS">Business Loan</option>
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
                min="3"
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
                placeholder="Describe why you need this loan"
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
          {loading ? (
            <p className="muted">Loading your requests...</p>
          ) : requests.length === 0 ? (
            <p className="muted">No loan requests submitted yet.</p>
          ) : (
            <div className="request-list">
              {requests.map((req) => (
                <div key={req._id} className="request-item">
                  <div className="request-top">
                    <strong>{req.loanType || "LOAN"}</strong>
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
                  {req.adminRemarks && (
                    <p className="remarks">Admin Remarks: {req.adminRemarks}</p>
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