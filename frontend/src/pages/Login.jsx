import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="lc-page">
      <Navbar />
      <div className="lc-center">
        <form className="lc-card" onSubmit={submit}>
          <h5 className="text-white mb-3">Login</h5>
          <label className="lc-label">Email</label>
          <input
            className="form-control mb-3"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <label className="lc-label">Password</label>
          <input
            className="form-control mb-3"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button className="btn-accent w-100" type="submit" disabled={busy}>
            {busy ? "Logging in..." : "Login"}
          </button>
          {error && <div className="lc-error">{error}</div>}
          <p className="mt-3 mb-0" style={{ color: "var(--text-muted)" }}>
            No account? <Link to="/signup">Sign up</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
