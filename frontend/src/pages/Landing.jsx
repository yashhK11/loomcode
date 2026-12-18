import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/api";
import { TEMPLATES } from "../utils/templates";
import Navbar from "../components/Navbar";

export default function Landing() {
  const navigate = useNavigate();
  const [roomName, setRoomName] = useState("");
  const [templateId, setTemplateId] = useState(TEMPLATES[0].id);
  const [joinId, setJoinId] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const createRoom = async () => {
    setError("");
    setBusy(true);
    try {
      const template = TEMPLATES.find((t) => t.id === templateId);
      const data = await api.post("/rooms", {
        name: roomName.trim() || "Untitled room",
        files: template.files,
      });
      navigate(`/join/${data.roomId}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const joinRoom = async (e) => {
    e.preventDefault();
    // works with a plain ID or a pasted link
    const id = joinId.trim().split("/").filter(Boolean).pop();
    if (!id) return;
    setError("");
    try {
      await api.get(`/rooms/${id}`);
      navigate(`/join/${id}`);
    } catch (err) {
      setError(
        err.status === 404
          ? "Room not found. Check the ID and try again."
          : err.message,
      );
    }
  };

  return (
    <div className="lc-page">
      <Navbar />
      <div className="lc-hero">
        <h1>Code together, in real time</h1>
        <p>
          Create a room, share the link, and start typing. No sign-up needed.
        </p>
      </div>

      <div className="lc-grid">
        <div className="lc-card">
          <h5 className="text-white mb-3">Create a room</h5>
          <label className="lc-label">Room name</label>
          <input
            className="form-control mb-3"
            placeholder="two-sum-practice"
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
          />
          <label className="lc-label">Starter template</label>
          <select
            className="form-select mb-3"
            value={templateId}
            onChange={(e) => setTemplateId(e.target.value)}
          >
            {TEMPLATES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
          <button
            className="btn-accent w-100"
            onClick={createRoom}
            disabled={busy}
          >
            <i className="bi bi-plus-lg"></i>{" "}
            {busy ? "Creating..." : "Create room"}
          </button>
        </div>

        <form className="lc-card" onSubmit={joinRoom}>
          <h5 className="text-white mb-3">Join a room</h5>
          <label className="lc-label">Room ID or link</label>
          <input
            className="form-control mb-3"
            placeholder="a8f3k2"
            value={joinId}
            onChange={(e) => setJoinId(e.target.value)}
          />
          <button className="lc-btn-outline w-100" type="submit">
            Join
          </button>
        </form>
      </div>

      {error && <div className="lc-error text-center pb-4">{error}</div>}
    </div>
  );
}
