import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="lc-navbar">
      <Link to="/" className="lc-brand">
        <i className="bi bi-code-slash"></i> LoomCode
      </Link>
      <div className="lc-nav-right">
        <Link to="/about" className="lc-link">
          About
        </Link>
        <Link to="/settings" className="lc-link">
          Settings
        </Link>
        {user ? (
          <>
            <Link to="/history" className="lc-link">
              History
            </Link>
            <span className="lc-link">{user.name}</span>
            <button
              className="lc-btn-outline"
              onClick={() => {
                logout();
                navigate("/");
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="lc-link">
              Login
            </Link>
            <Link to="/signup" className="lc-btn-outline">
              Sign up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
