import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import Message from "../components/Message";
import { getApiErrorMessage } from "../utils/validators";

const LoginPage = () => {
  const { login, sessionMessage } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [status, setStatus] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const infoMsg = location.state?.message || sessionMessage;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("running");
    setErrorMsg("");

    try {
      await login(form);
      setStatus("done");
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setStatus("failed");
      setErrorMsg(getApiErrorMessage(error));
    }
  };

  return (
    <div style={{ maxWidth: "420px", margin: "40px auto", padding: "24px" }}>
      <h2>Login</h2>
      <Message type="info" text={infoMsg} />
      <Message type="error" text={errorMsg} />
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "12px" }}>
        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        <button type="submit" disabled={status === "running"}>
          {status === "running" ? "Logging in..." : "Login"}
        </button>
      </form>
      <p style={{ marginTop: "12px" }}>
        New user? <Link to="/register">Register</Link>
      </p>
    </div>
  );
};

export default LoginPage;