import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { api } from "../api/api";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

export default function History() {
  const { user, loading } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!user) return;
    api
      .get("/rooms/mine")
      .then((data) => setRooms(data.rooms))
      .finally(() => setFetching(false));
  }, [user]);

  if (loading) return null;
  if (!user) return <Navigate to="/login" />;

  return (
    <div className="lc-page">
      <Navbar />
      <div className="container py-4" style={{ maxWidth: 720 }}>
        <h4 className="text-white mb-3">My rooms</h4>
        {fetching && <p style={{ color: "var(--text-muted)" }}>Loading...</p>}
        {!fetching && rooms.length === 0 && (
          <p style={{ color: "var(--text-muted)" }}>
            No rooms yet. Create one from the home page while logged in.
          </p>
        )}
        {rooms.map((r) => (
          <div className="lc-room-row" key={r.roomId}>
            <div>
              <div className="text-white">{r.name}</div>
              <div style={{ color: "var(--text-muted)", fontSize: 12 }}>
                {r.files.length} file(s) · Room {r.roomId} ·{" "}
                {new Date(r.updatedAt).toLocaleString()}
              </div>
            </div>
            <Link to={`/join/${r.roomId}`} className="lc-btn-outline">
              Open
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
