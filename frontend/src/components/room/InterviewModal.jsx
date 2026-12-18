import { useState } from "react";

export default function InterviewModal({
  interview,
  isHost,
  onStart,
  onStop,
  onClose,
}) {
  const [problem, setProblem] = useState(interview?.problem || "");
  const [minutes, setMinutes] = useState(interview?.minutes || 30);

  const start = (e) => {
    e.preventDefault();
    onStart({ problem, minutes });
    onClose();
  };

  return (
    <div className="lc-modal-backdrop" onClick={onClose}>
      <form
        className="lc-modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={start}
      >
        <h5 className="text-white mb-3">Interview mode</h5>
        {!isHost && (
          <p className="rm-muted">
            Only the host can start or stop an interview.
            {interview
              ? " An interview is running. See the Problem tab."
              : " No interview is running."}
          </p>
        )}

        <label className="lc-label">Problem statement</label>
        <textarea
          className="form-control mb-3"
          rows={6}
          maxLength={3000}
          disabled={!isHost}
          placeholder="Write the problem the candidate should solve"
          value={problem}
          onChange={(e) => setProblem(e.target.value)}
        />

        <label className="lc-label">Time limit (minutes)</label>
        <input
          className="form-control"
          type="number"
          min={1}
          max={240}
          disabled={!isHost}
          value={minutes}
          onChange={(e) => setMinutes(e.target.value)}
        />

        <div className="lc-modal-actions">
          <button type="button" className="lc-btn-outline" onClick={onClose}>
            Close
          </button>
          {isHost && interview && (
            <button
              type="button"
              className="lc-btn-outline"
              onClick={() => {
                onStop();
                onClose();
              }}
            >
              Stop interview
            </button>
          )}
          {isHost && (
            <button type="submit" className="btn-accent">
              {interview ? "Restart" : "Start interview"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
