import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api/api";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import NotFound from "./NotFound";

export default function JoinGuest() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [room, setRoom] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const stored = localStorage.getItem("loomcode_name") || "";
  const [typed, setTyped] = useState(null);
  const name = typed ?? (stored || user?.name || "");

  useEffect(() => {
    api
      .get(`/rooms/${roomId}`)
      .then((data) => setRoom(data.room))
      .catch(() => setNotFound(true));
  }, [roomId]);

  const join = (e) => {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) return;
    localStorage.setItem("loomcode_name", clean);
    navigate(`/room/${roomId}`);
  };

  if (notFound) return <NotFound message="Room not found" />;

  return (
    <div className="lc-page">
      <Navbar />
      <div className="lc-center">
        <form className="lc-card" onSubmit={join}>
          <h5 className="text-white mb-1">Join {room ? room.name : "room"}</h5>
          <p style={{ color: "var(--text-muted)" }}>Room ID: {roomId}</p>
          <label className="lc-label">Your name</label>
          <input
            className="form-control mb-3"
            placeholder="Enter your name"
            value={name}
            maxLength={24}
            autoFocus
            onChange={(e) => setTyped(e.target.value)}
          />
          <button className="btn-accent w-100" type="submit" disabled={!room}>
            Continue
          </button>
        </form>
      </div>
    </div>
  );
}
