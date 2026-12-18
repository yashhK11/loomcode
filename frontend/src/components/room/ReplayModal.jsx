import { useEffect, useState } from "react";
import { api } from "../../api/api";

export default function ReplayModal({ roomId, fileName, onClose }) {
  const [snaps, setSnaps] = useState([]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api
      .get(`/rooms/${roomId}/replay?file=${encodeURIComponent(fileName)}`)
      .then((data) => {
        if (cancelled) return;
        setSnaps(data.snapshots);
        setIndex(Math.max(data.snapshots.length - 1, 0));
      })
      .catch(() => {
        if (!cancelled) setError("Could not load the replay");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [roomId, fileName]);

  const atEnd = index >= snaps.length - 1;
  const isPlaying = playing && !atEnd;

  useEffect(() => {
    if (!isPlaying) return;
    const t = setInterval(
      () => setIndex((i) => Math.min(i + 1, snaps.length - 1)),
      700,
    );
    return () => clearInterval(t);
  }, [isPlaying, snaps.length]);

  const togglePlay = () => {
    if (atEnd) {
      setIndex(0);
      setPlaying(true);
    } else {
      setPlaying((p) => !p);
    }
  };

  const current = snaps[index];

  return (
    <div className="lc-modal-backdrop" onClick={onClose}>
      <div className="lc-modal wide" onClick={(e) => e.stopPropagation()}>
        <h5 className="text-white mb-3">Session replay · {fileName}</h5>

        {loading && <p className="rm-muted">Loading...</p>}
        {error && <p className="lc-error">{error}</p>}
        {!loading && !error && snaps.length === 0 && (
          <p className="rm-muted">
            No snapshots yet. Edit the file, pause for a moment, then open the
            replay again.
          </p>
        )}

        {current && (
          <>
            <div className="rp-controls">
              <button
                type="button"
                className="lc-btn-outline"
                onClick={togglePlay}
              >
                <i
                  className={`bi ${isPlaying ? "bi-pause-fill" : "bi-play-fill"}`}
                ></i>{" "}
                {isPlaying ? "Pause" : "Play"}
              </button>
              <input
                type="range"
                min={0}
                max={snaps.length - 1}
                value={index}
                onChange={(e) => {
                  setIndex(Number(e.target.value));
                  setPlaying(false);
                }}
              />
              <span className="rm-muted">
                {index + 1} / {snaps.length}
              </span>
            </div>
            <div className="rm-muted mb-2">
              {current.author} · {new Date(current.createdAt).toLocaleString()}
            </div>
            <pre className="rp-view">{current.content || "(empty file)"}</pre>
          </>
        )}

        <div className="lc-modal-actions">
          <button type="button" className="lc-btn-outline" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
