import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import Message from "../components/Message";
import { getApiErrorMessage } from "../utils/validators";

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", age: "" });
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState([]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("running");
    setMessage("");
    setErrors([]);

    try {
      const res = await register({
        ...form,
        age: Number(form.age),
      });
      setStatus("done");
      navigate("/login", { state: { message: res.data.message } });
    } catch (error) {
      setStatus("failed");
      setMessage(getApiErrorMessage(error));
      setErrors(error.response?.data?.errors || []);
    }
  };

  return (
    <div style={{ maxWidth: "420px", margin: "40px auto", padding: "24px" }}>
      <h2>Register</h2>
      <Message type="error" text={message} errors={errors} />
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "12px" }}>
        <input
          placeholder="Full Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <input
          type="password"
          placeholder="Password (8+, upper, lower, special)"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        <input
          type="number"
          placeholder="Age (18+)"
          value={form.age}
          onChange={(e) => setForm({ ...form, age: e.target.value })}
          required
        />
        <button type="submit" disabled={status === "running"}>
          {status === "running" ? "Registering..." : "Register"}
        </button>
      </form>
      <p style={{ marginTop: "12px" }}>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
};

export default RegisterPage;