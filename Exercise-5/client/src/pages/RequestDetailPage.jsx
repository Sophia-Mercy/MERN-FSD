import { useEffect, useState, useCallback } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import {
  getRequestByIdApi,
  updateDraftApi,
  submitDraftApi,
  discardDraftApi,
  cancelRequestApi,
  decideRequestApi,
} from "../api/requestApi";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";
import ConfirmInline from "../components/ConfirmInline";
import Loading from "../components/Loading";
import Message from "../components/Message";
import {
  LOAN_TYPES,
  validateRequestForm,
  validateRemarks,
  getApiErrorMessage,
} from "../utils/validators";

const RequestDetailPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, handleUnauthorized } = useAuth();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [feedback, setFeedback] = useState({
    type: location.state?.message ? "success" : "info",
    text: location.state?.message || "",
    errors: [],
  });

  const [mode, setMode] = useState("view"); // view | edit | confirm-submit | confirm-discard | confirm-cancel | confirm-approve | confirm-reject
  const [actionState, setActionState] = useState("idle"); // idle | running | done | failed
  const [editForm, setEditForm] = useState({
    loanType: "HOME",
    amount: "",
    tenureMonths: "",
    purpose: "",
  });
  const [remarks, setRemarks] = useState("");

  const fetchRequest = useCallback(async () => {
    setLoading(true);
    setPageError("");
    try {
      const res = await getRequestByIdApi(id);
      const data = res.data.data;
      setRequest(data);
      setEditForm({
        loanType: data.loanType,
        amount: data.amount,
        tenureMonths: data.tenureMonths,
        purpose: data.purpose,
      });
    } catch (err) {
      if (err.response?.status === 401) {
        handleUnauthorized(err.response.data?.message);
        navigate("/login", { replace: true });
        return;
      }
      setPageError(getApiErrorMessage(err));
      setRequest(null);
    } finally {
      setLoading(false);
    }
  }, [id, handleUnauthorized, navigate]);

  useEffect(() => {
    fetchRequest();
  }, [fetchRequest]);

  const handleActionError = async (err) => {
    setActionState("failed");
    if (err.response?.status === 401) {
      handleUnauthorized(err.response.data?.message);
      navigate("/login", { replace: true });
      return;
    }
    setFeedback({
      type: "error",
      text: getApiErrorMessage(err),
      errors: err.response?.data?.errors || [],
    });
    if (err.response?.status === 409) {
      setMode("view");
      await fetchRequest();
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    const errs = validateRequestForm(editForm);
    if (errs.length > 0) {
      setFeedback({ type: "error", text: "Validation failed", errors: errs });
      return;
    }

    setActionState("running");
    try {
      const res = await updateDraftApi(id, {
        loanType: editForm.loanType,
        amount: Number(editForm.amount),
        tenureMonths: Number(editForm.tenureMonths),
        purpose: editForm.purpose.trim(),
      });
      setActionState("done");
      setMode("view");
      setFeedback({ type: "success", text: res.data.message, errors: [] });
      await fetchRequest();
    } catch (err) {
      await handleActionError(err);
    }
  };

  const handleSubmitDraft = async () => {
    setActionState("running");
    try {
      const res = await submitDraftApi(id);
      setActionState("done");
      setMode("view");
      setFeedback({ type: "success", text: res.data.message, errors: [] });
      await fetchRequest();
    } catch (err) {
      await handleActionError(err);
    }
  };

  const handleDiscardDraft = async () => {
    setActionState("running");
    try {
      await discardDraftApi(id);
      setActionState("done");
      navigate("/requests", { state: { message: "Draft discarded." } });
    } catch (err) {
      await handleActionError(err);
    }
  };

  const handleCancelRequest = async () => {
    setActionState("running");
    try {
      const res = await cancelRequestApi(id);
      setActionState("done");
      setMode("view");
      setFeedback({ type: "success", text: res.data.message, errors: [] });
      await fetchRequest();
    } catch (err) {
      await handleActionError(err);
    }
  };

  const handleDecide = async (decisionStatus) => {
    const errMsg = validateRemarks(remarks, decisionStatus === "REJECTED");
    if (errMsg) {
      setFeedback({ type: "error", text: errMsg, errors: [] });
      setMode("view");
      return;
    }

    setActionState("running");
    try {
      const res = await decideRequestApi(id, {
        status: decisionStatus,
        remarks: remarks.trim() || undefined,
      });
      setActionState("done");
      setMode("view");
      setRemarks("");
      setFeedback({ type: "success", text: res.data.message, errors: [] });
      await fetchRequest();
    } catch (err) {
      await handleActionError(err);
    }
  };

  if (loading) return <Loading text="Loading request..." />;

  if (pageError) {
    return (
      <div style={{ maxWidth: "600px", margin: "32px auto", padding: "24px" }}>
        <Message type="error" text={pageError} />
        <Link to="/requests">Back to Requests</Link>
      </div>
    );
  }

  if (!request) return null;

  const isOwner = user.role === "USER" && request.user?._id === user._id;
  const isAdmin = user.role === "ADMIN";
  const busy = actionState === "running";

  return (
    <div style={{ maxWidth: "700px", margin: "32px auto", padding: "24px" }}>
      <Link to="/requests">← Back to Requests</Link>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "12px" }}>
        <h2>Loan Request Detail</h2>
        <StatusBadge status={request.status} />
      </div>

      <Message type={feedback.type} text={feedback.text} errors={feedback.errors} />

      {mode === "edit" ? (
        <form onSubmit={handleSaveEdit} noValidate style={{ display: "grid", gap: "12px", marginTop: "16px" }}>
          <label>
            Loan Type
            <select
              value={editForm.loanType}
              onChange={(e) => setEditForm({ ...editForm, loanType: e.target.value })}
              style={{ width: "100%", padding: "6px" }}
            >
              {LOAN_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </label>
          <label>
            Amount
            <input
              type="number"
              value={editForm.amount}
              onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })}
              style={{ width: "100%", padding: "6px" }}
            />
          </label>
          <label>
            Tenure (months)
            <input
              type="number"
              value={editForm.tenureMonths}
              onChange={(e) => setEditForm({ ...editForm, tenureMonths: e.target.value })}
              style={{ width: "100%", padding: "6px" }}
            />
          </label>
          <label>
            Purpose
            <textarea
              rows="3"
              value={editForm.purpose}
              onChange={(e) => setEditForm({ ...editForm, purpose: e.target.value })}
              style={{ width: "100%", padding: "6px" }}
            />
          </label>
          <div style={{ display: "flex", gap: "10px" }}>
            <button type="submit" disabled={busy}>
              {busy ? "Saving..." : "Save changes"}
            </button>
            <button type="button" disabled={busy} onClick={() => setMode("view")}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div style={{ lineHeight: "1.9", marginTop: "16px" }}>
          <div><strong>Requester:</strong> {request.user?.name} ({request.user?.email})</div>
          <div><strong>Loan Type:</strong> {request.loanType}</div>
          <div><strong>Amount:</strong> {request.amount.toLocaleString()}</div>
          <div><strong>Tenure:</strong> {request.tenureMonths} months</div>
          <div><strong>Purpose:</strong> {request.purpose}</div>
          <div><strong>Created At:</strong> {new Date(request.createdAt).toLocaleString()}</div>
          {request.submittedAt && (
            <div><strong>Submitted At:</strong> {new Date(request.submittedAt).toLocaleString()}</div>
          )}
          {request.reviewedBy && (
            <div><strong>Reviewed By:</strong> {request.reviewedBy.name}</div>
          )}
          {request.reviewedAt && (
            <div><strong>Reviewed At:</strong> {new Date(request.reviewedAt).toLocaleString()}</div>
          )}
          {request.remarks && (
            <div><strong>Remarks:</strong> {request.remarks}</div>
          )}
        </div>
      )}

      {/* Owner + DRAFT actions */}
      {isOwner && request.status === "DRAFT" && mode !== "edit" && (
        <div style={{ marginTop: "20px" }}>
          <div style={{ display: "flex", gap: "10px" }}>
            <button type="button" disabled={busy} onClick={() => setMode("edit")}>
              Edit
            </button>
            <button type="button" disabled={busy} onClick={() => setMode("confirm-submit")}>
              Submit
            </button>
            <button type="button" disabled={busy} onClick={() => setMode("confirm-discard")}>
              Discard
            </button>
          </div>
          {mode === "confirm-submit" && (
            <ConfirmInline
              message="After submitting you cannot edit. Are you sure?"
              onConfirm={handleSubmitDraft}
              onCancel={() => setMode("view")}
              disabled={busy}
            />
          )}
          {mode === "confirm-discard" && (
            <ConfirmInline
              message="Discard this draft? Are you sure?"
              onConfirm={handleDiscardDraft}
              onCancel={() => setMode("view")}
              disabled={busy}
            />
          )}
        </div>
      )}

      {/* Owner + PENDING action */}
      {isOwner && request.status === "PENDING" && (
        <div style={{ marginTop: "20px" }}>
          <button type="button" disabled={busy} onClick={() => setMode("confirm-cancel")}>
            Cancel
          </button>
          {mode === "confirm-cancel" && (
            <ConfirmInline
              message="Cancel this request? Are you sure?"
              onConfirm={handleCancelRequest}
              onCancel={() => setMode("view")}
              disabled={busy}
            />
          )}
        </div>
      )}

      {/* ADMIN + PENDING actions */}
      {isAdmin && request.status === "PENDING" && (
        <div style={{ marginTop: "20px" }}>
          <label style={{ display: "block", marginBottom: "8px" }}>
            Remarks (required for Reject, optional for Approve, max 300 chars)
            <textarea
              rows="3"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              style={{ width: "100%", padding: "6px", marginTop: "4px" }}
            />
          </label>
          <div style={{ display: "flex", gap: "10px" }}>
            <button type="button" disabled={busy} onClick={() => setMode("confirm-approve")}>
              Approve
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                const errMsg = validateRemarks(remarks, true);
                if (errMsg) {
                  setFeedback({ type: "error", text: errMsg, errors: [] });
                  return;
                }
                setMode("confirm-reject");
              }}
            >
              Reject
            </button>
          </div>
          {mode === "confirm-approve" && (
            <ConfirmInline
              message="Approve this request? Are you sure?"
              onConfirm={() => handleDecide("APPROVED")}
              onCancel={() => setMode("view")}
              disabled={busy}
            />
          )}
          {mode === "confirm-reject" && (
            <ConfirmInline
              message="Reject this request? Are you sure?"
              onConfirm={() => handleDecide("REJECTED")}
              onCancel={() => setMode("view")}
              disabled={busy}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default RequestDetailPage;