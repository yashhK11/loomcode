import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await signup(name, email, password);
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
          <h5 className="text-white mb-3">Create account</h5>
          <label className="lc-label">Name</label>
          <input
            className="form-control mb-3"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <label className="lc-label">Email</label>
          <input
            className="form-control mb-3"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <label className="lc-label">Password (min 6 characters)</label>
          <input
            className="form-control mb-3"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button className="btn-accent w-100" type="submit" disabled={busy}>
            {busy ? "Creating..." : "Sign up"}
          </button>
          {error && <div className="lc-error">{error}</div>}
          <p className="mt-3 mb-0" style={{ color: "var(--text-muted)" }}>
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
