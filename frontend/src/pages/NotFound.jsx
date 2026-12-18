import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function NotFound({ message = "Page not found" }) {
  return (
    <div className="lc-page">
      <Navbar />
      <div className="lc-center">
        <div className="text-center">
          <h1 style={{ color: "var(--text-bright)", fontSize: 64 }}>404</h1>
          <p style={{ color: "var(--text-muted)" }}>{message}</p>
          <Link
            to="/"
            className="btn-accent text-decoration-none d-inline-block"
          >
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
