import { useState } from "react";

export default function RoomSettingsModal({
  roomName,
  viewOnly,
  isHost,
  hostName,
  onSave,
  onClose,
}) {
  const [name, setName] = useState(roomName);
  const [locked, setLocked] = useState(viewOnly);

  const submit = (e) => {
    e.preventDefault();
    onSave({ name: name.trim() || roomName, viewOnly: locked });
    onClose();
  };

  return (
    <div className="lc-modal-backdrop" onClick={onClose}>
      <form
        className="lc-modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
      >
        <h5 className="text-white mb-3">Room settings</h5>
        {!isHost && (
          <p className="rm-muted">
            Only the host ({hostName || "the first person in the room"}) can
            change these settings.
          </p>
        )}

        <label className="lc-label">Room name</label>
        <input
          className="form-control mb-3"
          value={name}
          maxLength={60}
          disabled={!isHost}
          onChange={(e) => setName(e.target.value)}
        />

        <label className="lc-check">
          <input
            type="checkbox"
            checked={locked}
            disabled={!isHost}
            onChange={(e) => setLocked(e.target.checked)}
          />
          View-only mode (only the host can edit files)
        </label>

        <div className="lc-modal-actions">
          <button type="button" className="lc-btn-outline" onClick={onClose}>
            {isHost ? "Cancel" : "Close"}
          </button>
          {isHost && (
            <button type="submit" className="btn-accent">
              Save
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
