import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { createDraftApi } from "../api/requestApi";
import { useAuth } from "../context/AuthContext";
import Message from "../components/Message";
import { LOAN_TYPES, validateRequestForm, getApiErrorMessage } from "../utils/validators";

const RequestNewPage = () => {
  const { handleUnauthorized } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    loanType: "HOME",
    amount: "",
    tenureMonths: "",
    purpose: "",
  });
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState([]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setErrors([]);

    const validationErrors = validateRequestForm(form);
    if (validationErrors.length > 0) {
      setMessage("Validation failed");
      setErrors(validationErrors);
      return;
    }

    setStatus("running");
    try {
      const res = await createDraftApi({
        loanType: form.loanType,
        amount: Number(form.amount),
        tenureMonths: Number(form.tenureMonths),
        purpose: form.purpose.trim(),
      });
      setStatus("done");
      navigate(`/requests/${res.data.data._id}`, {
        state: { message: "Draft saved. Submit it when you are ready." },
      });
    } catch (err) {
      if (err.response?.status === 401) {
        handleUnauthorized(err.response.data?.message);
        navigate("/login", { replace: true });
        return;
      }
      setStatus("failed");
      setMessage(getApiErrorMessage(err));
      setErrors(err.response?.data?.errors || []);
    }
  };

  return (
    <div style={{ maxWidth: "500px", margin: "32px auto", padding: "24px" }}>
      <h2>New Loan Request</h2>
      <Message type="error" text={message} errors={errors} />
      <form onSubmit={handleSubmit} noValidate style={{ display: "grid", gap: "12px" }}>
        <label>
          Loan Type
          <select
            value={form.loanType}
            onChange={(e) => setForm({ ...form, loanType: e.target.value })}
            style={{ width: "100%", padding: "6px" }}
          >
            {LOAN_TYPES.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </label>
        <label>
          Amount (10,000 - 10,000,000)
          <input
            type="number"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            style={{ width: "100%", padding: "6px" }}
          />
        </label>
        <label>
          Tenure in Months (6 - 360)
          <input
            type="number"
            value={form.tenureMonths}
            onChange={(e) => setForm({ ...form, tenureMonths: e.target.value })}
            style={{ width: "100%", padding: "6px" }}
          />
        </label>
        <label>
          Purpose (10 - 200 characters)
          <textarea
            rows="3"
            value={form.purpose}
            onChange={(e) => setForm({ ...form, purpose: e.target.value })}
            style={{ width: "100%", padding: "6px" }}
          />
        </label>
        <div style={{ display: "flex", gap: "10px" }}>
          <button type="submit" disabled={status === "running"}>
            {status === "running" ? "Saving..." : "Save as draft"}
          </button>
          <Link to="/requests"><button type="button">Cancel</button></Link>
        </div>
      </form>
    </div>
  );
};

export default RequestNewPage;